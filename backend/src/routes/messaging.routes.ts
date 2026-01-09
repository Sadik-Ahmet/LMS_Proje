import express from 'express';
import {
    getUserConversations,
    getOrCreateDirectConversation,
    getConversationMessages,
    sendMessage,
    markMessagesRead,
    setTypingIndicator,
    getTypingUsers,
    deleteMessage,
} from '../controllers/messaging.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = express.Router();

// Conversations
router.get('/messages/conversations', authenticateToken, getUserConversations);
router.post('/messages/conversations/direct', authenticateToken, getOrCreateDirectConversation);

// Messages
router.get('/messages/conversations/:conversationId/messages', authenticateToken, getConversationMessages);
router.post('/messages/conversations/:conversationId/messages', authenticateToken, sendMessage);
router.put('/messages/conversations/:conversationId/read', authenticateToken, markMessagesRead);

// Typing indicators
router.post('/messages/conversations/:conversationId/typing', authenticateToken, setTypingIndicator);
router.get('/messages/conversations/:conversationId/typing', authenticateToken, getTypingUsers);

// Delete
router.delete('/messages/:messageId', authenticateToken, deleteMessage);

export default router;
