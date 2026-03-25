import Chat from "../models/chat.model.js";
import Message from "../models/message.model.js";
import { askAI } from "../services/ai.service.js";
import { searchWeb } from "../services/search.service.js";

export const aiController = async (req, res) => {
  try {
    const { chatId, question } = req.body;

    if (!question || question.trim() === "") {
      return res.status(400).json({ message: "Question is required" });
    }

    let chat;

    // ✅ find or create chat
    if (chatId) {
      chat = await Chat.findById(chatId);
      if (!chat) {
        return res.status(404).json({ message: "Chat not found" });
      }
    } else {
      chat = await Chat.create({
        userId: req.user.id,
        title: question.slice(0, 30),
      });
    }

    // ✅ save user message
    await Message.create({
      chatId: chat._id,
      role: "user",
      content: question,
    });

    // ✅ fetch recent messages from DB
    const messages = await Message.find({ chatId: chat._id })
      .sort({ createdAt: -1 })
      .limit(8);

    const recentMessages = messages.reverse(); // important

    // 🔍 Tavily search
    const searchResults = await searchWeb(question);
    const topResults = searchResults.slice(0, 3);

    // 🤖 AI call
    const answer = await askAI(recentMessages, topResults);

    // ✂️ limit response
    const MAX_LENGTH = 2000;
    const safeAnswer =
      answer.length > MAX_LENGTH ? answer.slice(0, MAX_LENGTH) : answer;

    // ✅ save AI message
    await Message.create({
      chatId: chat._id,
      role: "assistant",
      content: safeAnswer,
    });

    res.json({
      answer: safeAnswer,
      chatId: chat._id,
      sources: topResults,
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: "AI error",
      error: err.message,
    });
  }
};

export const getUserChats = async (req, res) => {
  try {
    const chats = await Chat.find({ userId: req.user.id })
      .select("_id title createdAt")
      .sort({ updatedAt: -1 });

    res.json(chats);
  } catch (err) {
    res.status(500).json({ message: "Error fetching chats" });
  }
};
export const getChatById = async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.id);

    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    const messages = await Message.find({ chatId: chat._id })
      .sort({ createdAt: 1 });

    res.json({ chat, messages });
  } catch (err) {
    res.status(500).json({ message: "Error fetching chat" });
  }
};
