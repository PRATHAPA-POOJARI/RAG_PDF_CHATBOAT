
import { useState } from "react";

import {
  Box,
  Typography,
  TextField,
  IconButton,
  Button,
  Paper,
  Avatar,
  Divider,
  List,
  ListItemButton,
  ListItemText,
  Tooltip,
  CircularProgress,
} from "@mui/material";

import MenuBookIcon from "@mui/icons-material/MenuBook";
import SendIcon from "@mui/icons-material/Send";
import AddIcon from "@mui/icons-material/Add";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import LogoutIcon from "@mui/icons-material/Logout";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import PersonIcon from "@mui/icons-material/Person";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";

import { sendMessage } from "../services/chatService";
import { uploadPdf } from "../services/documentService";
import { useNavigate } from "react-router-dom";

interface Message {
  id: number;
  text: string;
  sender: "user" | "assistant";
}

const Chat = () => {
  const navigate = useNavigate();

  // Message states
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);

  // PDF states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Store MongoDB document ID
  const [selectedDocumentId, setSelectedDocumentId] =
    useState<string | null>(null);

  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // AI loading state
  const [loading, setLoading] = useState(false);

  // Send message to backend and receive AI response
  const handleSend = async () => {
    if (!message.trim() || loading || uploading) return;

    // Check whether PDF is uploaded
    if (!selectedDocumentId) {
      alert("Please upload a PDF document first.");
      return;
    }

    const userMessage = message.trim();

    const userId = Date.now();
    const assistantId = userId + 1;

    setMessage("");
    setLoading(true);

    // Add user message and empty assistant message
    setMessages((prev) => [
      ...prev,
      {
        id: userId,
        text: userMessage,
        sender: "user",
      },
      {
        id: assistantId,
        text: "",
        sender: "assistant",
      },
    ]);

    try {
      // Send question and selected PDF ID
      await sendMessage(
        userMessage,
        selectedDocumentId,
        (token) => {
          // Display streamed AI response
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantId
                ? {
                    ...msg,
                    text: msg.text + token,
                  }
                : msg
            )
          );
        }
      );
    } catch (error) {
      console.error("Chat Streaming Error:", error);

      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to generate answer.";

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId
            ? {
                ...msg,
                text: errorMessage,
              }
            : msg
        )
      );
    } finally {
      setLoading(false);
    }
  };

  // New chat
  const handleNewChat = () => {
    setMessages([]);
    setMessage("");

    setSelectedFile(null);
    setSelectedDocumentId(null);

    setUploadStatus("");
    setUploadSuccess(false);
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  // PDF selection and upload
  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    // Validate PDF type
    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      alert("Please select a PDF file");
      event.target.value = "";
      return;
    }

    // Validate file size (10 MB)
    if (file.size > 10 * 1024 * 1024) {
      alert("PDF size must be less than 10 MB");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);

    // Clear previous document ID while new PDF uploads
    setSelectedDocumentId(null);

    setUploading(true);
    setUploadStatus("Uploading PDF...");
    setUploadSuccess(false);

    try {
      // Upload PDF to backend
      const response = await uploadPdf(file);

      console.log("PDF Upload Response:", response);

      // Store MongoDB document ID
      setSelectedDocumentId(response.document.id);

      setUploadSuccess(true);

      setUploadStatus(
        `PDF uploaded successfully! ${response.document.totalChunks} chunks created.`
      );
    } catch (error: unknown) {
      console.error("PDF Upload Error:", error);

      let errorMessage = "PDF upload failed";

      if (
        typeof error === "object" &&
        error !== null &&
        "response" in error
      ) {
        const apiError = error as {
          response?: {
            data?: {
              message?: string;
            };
          };
        };

        errorMessage =
          apiError.response?.data?.message || errorMessage;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      setUploadStatus(errorMessage);
      setUploadSuccess(false);
      setSelectedDocumentId(null);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  // Remove selected PDF
  const handleRemoveFile = () => {
    setSelectedFile(null);
    setSelectedDocumentId(null);

    setUploadStatus("");
    setUploadSuccess(false);
  };

  return (
    <Box
      sx={{
        display: "flex",
        height: "100vh",
        bgcolor: "#f5f7fb",
      }}
    >
      {/* LEFT SIDEBAR */}

      <Box
        sx={{
          width: 270,
          bgcolor: "#111827",
          color: "white",
          display: "flex",
          flexDirection: "column",
          p: 2,
        }}
      >
        {/* LOGO */}

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            mb: 4,
          }}
        >
          <SmartToyIcon
            sx={{
              fontSize: 32,
              color: "#60a5fa",
            }}
          />

          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            RAG AI Chatbot
          </Typography>
        </Box>

        {/* NEW CHAT BUTTON */}

        <Button
          fullWidth
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={handleNewChat}
          sx={{
            color: "white",
            borderColor: "#4b5563",
            py: 1.2,
            mb: 3,
            "&:hover": {
              borderColor: "white",
              bgcolor: "#1f2937",
            },
          }}
        >
          New Chat
        </Button>

        {/* RECENT CHATS */}

        <Typography
          variant="caption"
          sx={{
            color: "#9ca3af",
            mb: 1,
          }}
        >
          RECENT CHATS
        </Typography>

        <List>
          <ListItemButton sx={{ borderRadius: 2 }}>
            <ListItemText
              primary="New conversation"
              slotProps={{
                primary: {
                  sx: {
                    fontSize: 14,
                  },
                },
              }}
            />
          </ListItemButton>
        </List>

        <Box sx={{ flexGrow: 1 }} />

        <Divider
          sx={{
            borderColor: "#374151",
            mb: 2,
          }}
        />

        {/* LOGOUT */}

        <Button
          startIcon={<LogoutIcon />}
          onClick={handleLogout}
          sx={{
            color: "#fca5a5",
            justifyContent: "flex-start",
          }}
        >
          Logout
        </Button>
      </Box>

      {/* MAIN CHAT AREA */}

      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
        }}
      >
        {/* HEADER */}

        <Box
          sx={{
            bgcolor: "white",
            px: 3,
            py: 2,
            borderBottom: "1px solid #e5e7eb",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box>
            <Typography
              variant="h6"
              sx={{ fontWeight: 700 }}
            >
              AI Assistant
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              Ask questions about your PDF documents
            </Typography>
          </Box>

          <Avatar sx={{ bgcolor: "#2563eb" }}>
            <PersonIcon />
          </Avatar>
        </Box>

        {/* MESSAGE AREA */}

        <Box
          sx={{
            flex: 1,
            overflowY: "auto",
            p: { xs: 2, md: 4 },
          }}
        >
          {messages.length === 0 ? (
            <Box
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
              }}
            >
              <Avatar
                sx={{
                  bgcolor: "#dbeafe",
                  color: "#2563eb",
                  width: 70,
                  height: 70,
                  mb: 2,
                }}
              >
                <MenuBookIcon sx={{ fontSize: 36 }} />
              </Avatar>

              <Typography
                variant="h4"
                sx={{ fontWeight: 700 }}
              >
                Welcome to RAG AI
              </Typography>

              <Typography
                color="text.secondary"
                sx={{
                  mt: 1,
                  maxWidth: 450,
                }}
              >
                Upload your PDF document and ask questions.
                Your AI assistant will help you find answers
                from your documents.
              </Typography>

              <Paper
                variant="outlined"
                sx={{
                  p: 3,
                  mt: 4,
                  maxWidth: 400,
                  borderRadius: 3,
                }}
              >
                <Typography sx={{ fontWeight: 600 }}>
                  How can I help you?
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 1 }}
                >
                  Start by uploading a PDF and asking a
                  question about its contents.
                </Typography>
              </Paper>
            </Box>
          ) : (
            <Box
              sx={{
                maxWidth: 850,
                mx: "auto",
              }}
            >
              {messages.map((msg) => (
                <Box
                  key={msg.id}
                  sx={{
                    display: "flex",
                    justifyContent:
                      msg.sender === "user"
                        ? "flex-end"
                        : "flex-start",
                    mb: 3,
                    gap: 1.5,
                  }}
                >
                  {msg.sender === "assistant" && (
                    <Avatar sx={{ bgcolor: "#2563eb" }}>
                      <SmartToyIcon />
                    </Avatar>
                  )}

                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      maxWidth: "75%",
                      borderRadius: 3,
                      bgcolor:
                        msg.sender === "user"
                          ? "#2563eb"
                          : "white",
                      color:
                        msg.sender === "user"
                          ? "white"
                          : "#111827",
                      whiteSpace: "pre-wrap",
                      overflowWrap: "anywhere",
                    }}
                  >
                    <Typography>{msg.text}</Typography>
                  </Paper>

                  {msg.sender === "user" && (
                    <Avatar sx={{ bgcolor: "#64748b" }}>
                      <PersonIcon />
                    </Avatar>
                  )}
                </Box>
              ))}

              {/* AI LOADING INDICATOR */}

              {loading && (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    mb: 3,
                  }}
                >
                  <Avatar sx={{ bgcolor: "#2563eb" }}>
                    <SmartToyIcon />
                  </Avatar>

                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      borderRadius: 3,
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >
                    <CircularProgress size={18} />

                    <Typography color="text.secondary">
                      AI is thinking...
                    </Typography>
                  </Paper>
                </Box>
              )}
            </Box>
          )}
        </Box>

        {/* SELECTED PDF */}

        {selectedFile && (
          <Box sx={{ px: 3, pb: 1 }}>
            <Paper
              variant="outlined"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 1,
                p: 1,
              }}
            >
              <PictureAsPdfIcon color="error" />

              <Typography variant="body2">
                {selectedFile.name}
              </Typography>

              {uploading && (
                <CircularProgress size={18} />
              )}

              <Button
                size="small"
                disabled={uploading}
                onClick={handleRemoveFile}
              >
                Remove
              </Button>
            </Paper>

            {uploadStatus && (
              <Typography
                variant="caption"
                sx={{
                  mt: 1,
                  display: "block",
                }}
                color={
                  uploadSuccess
                    ? "success.main"
                    : uploading
                    ? "text.secondary"
                    : "error.main"
                }
              >
                {uploadStatus}
              </Typography>
            )}
          </Box>
        )}

        {/* MESSAGE INPUT */}

        <Box
          sx={{
            p: 2,
            bgcolor: "white",
            borderTop: "1px solid #e5e7eb",
          }}
        >
          <Box
            sx={{
              maxWidth: 850,
              mx: "auto",
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            {/* PDF UPLOAD */}

            <Tooltip title="Upload PDF">
              <IconButton
                component="label"
                color="primary"
                disabled={uploading}
              >
                <AttachFileIcon />

                <input
                  hidden
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                />
              </IconButton>
            </Tooltip>

            {/* MESSAGE FIELD */}

            <TextField
              fullWidth
              placeholder="Ask anything about your documents..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              size="small"
              disabled={loading || uploading}
            />

            {/* SEND BUTTON */}

            <IconButton
              color="primary"
              onClick={handleSend}
              disabled={
                !message.trim() ||
                loading ||
                uploading
              }
              sx={{
                bgcolor: "#2563eb",
                color: "white",
                "&:hover": {
                  bgcolor: "#1d4ed8",
                },
                "&.Mui-disabled": {
                  bgcolor: "#e5e7eb",
                },
              }}
            >
              <SendIcon />
            </IconButton>
          </Box>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              display: "block",
              textAlign: "center",
              mt: 1,
            }}
          >
            Powered by MiniLM embeddings and Ollama Qwen3 8B
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default Chat;
