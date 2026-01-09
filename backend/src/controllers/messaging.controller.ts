import { Request, Response } from 'express';
import { pool } from '../config/database';

/**
 * Get user's conversations
 * GET /api/v1/messages/conversations
 */
export const getUserConversations = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?.userId;
        const { limit = 50 } = req.query;

        const result = await pool.query(
            `SELECT 
        c.*,
        (SELECT content FROM messages WHERE conversation_id = c.id AND is_deleted = false ORDER BY created_at DESC LIMIT 1) as last_message,
        (SELECT COUNT(*) FROM messages m 
         WHERE m.conversation_id = c.id 
           AND m.sender_id != $1 
           AND m.is_deleted = false
           AND NOT EXISTS (SELECT 1 FROM message_reads mr WHERE mr.message_id = m.id AND mr.user_id = $1)
        ) as unread_count,
        CASE 
          WHEN c.type = 'direct' THEN (
            SELECT u.first_name || ' ' || u.last_name 
            FROM conversation_participants cp
            JOIN users u ON cp.user_id = u.id
            WHERE cp.conversation_id = c.id AND cp.user_id != $1
            LIMIT 1
          )
          ELSE c.name
        END as display_name,
        CASE 
          WHEN c.type = 'direct' THEN (
            SELECT u.profile_image_url
            FROM conversation_participants cp
            JOIN users u ON cp.user_id = u.id
            WHERE cp.conversation_id = c.id AND cp.user_id != $1
            LIMIT 1
          )
          ELSE c.avatar_url
        END as display_avatar
       FROM conversations c
       JOIN conversation_participants cp ON c.id = cp.conversation_id
       WHERE cp.user_id = $1 AND cp.left_at IS NULL AND c.is_active = true
       ORDER BY c.last_message_at DESC NULLS LAST, c.created_at DESC
       LIMIT $2`,
            [userId, limit]
        );

        res.json({ conversations: result.rows });
    } catch (error) {
        console.error('Get conversations error:', error);
        res.status(500).json({ error: 'Failed to fetch conversations' });
    }
};

/**
 * Get or create direct conversation
 * POST /api/v1/messages/conversations/direct
 */
export const getOrCreateDirectConversation = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user?.userId;
        const { recipientId } = req.body;

        if (!recipientId) {
            res.status(400).json({ error: 'Recipient ID is required' });
            return;
        }

        const result = await pool.query(
            'SELECT get_or_create_conversation($1, $2) as conversation_id',
            [userId, recipientId]
        );

        const conversationId = result.rows[0].conversation_id;

        // Get conversation details
        const convResult = await pool.query(
            `SELECT c.*,
        u.first_name || ' ' || u.last_name as recipient_name,
        u.profile_image_url as recipient_avatar
       FROM conversations c
       JOIN conversation_participants cp ON c.id = cp.conversation_id
       JOIN users u ON cp.user_id = u.id
       WHERE c.id = $1 AND u.id = $2`,
            [conversationId, recipientId]
        );

        res.json({ conversation: convResult.rows[0] });
    } catch (error) {
        console.error('Get/create conversation error:', error);
        res.status(500).json({ error: 'Failed to get conversation' });
    }
};

/**
 * Get conversation messages
 * GET /api/v1/messages/conversations/:conversationId/messages
 */
export const getConversationMessages = async (req: Request, res: Response): Promise<void> => {
    try {
        const { conversationId } = req.params;
        const userId = req.user?.userId;
        const { limit = 50, before } = req.query;

        // Verify user is participant
        const participantCheck = await pool.query(
            'SELECT 1 FROM conversation_participants WHERE conversation_id = $1 AND user_id = $2',
            [conversationId, userId]
        );

        if (participantCheck.rows.length === 0) {
            res.status(403).json({ error: 'Access denied' });
            return;
        }

        let query = `
      SELECT 
        m.*,
        u.first_name || ' ' || u.last_name as sender_name,
        u.profile_image_url as sender_avatar,
        EXISTS (SELECT 1 FROM message_reads WHERE message_id = m.id AND user_id = $2) as is_read
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.conversation_id = $1 AND m.is_deleted = false
    `;

        const params: any[] = [conversationId, userId];

        if (before) {
            params.push(before);
            query += ` AND m.created_at < (SELECT created_at FROM messages WHERE id = $${params.length})`;
        }

        params.push(limit);
        query += ` ORDER BY m.created_at DESC LIMIT $${params.length}`;

        const result = await pool.query(query, params);

        res.json({
            messages: result.rows.reverse(), // Return in chronological order
            hasMore: result.rows.length === Number(limit),
        });
    } catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({ error: 'Failed to fetch messages' });
    }
};

/**
 * Send message
 * POST /api/v1/messages/conversations/:conversationId/messages
 */
export const sendMessage = async (req: Request, res: Response): Promise<void> => {
    try {
        const { conversationId } = req.params;
        const userId = req.user?.userId;
        const { content, messageType = 'text', attachmentUrl, replyToMessageId } = req.body;

        if (!content && !attachmentUrl) {
            res.status(400).json({ error: 'Content or attachment is required' });
            return;
        }

        // Verify user is participant
        const participantCheck = await pool.query(
            'SELECT 1 FROM conversation_participants WHERE conversation_id = $1 AND user_id = $2',
            [conversationId, userId]
        );

        if (participantCheck.rows.length === 0) {
            res.status(403).json({ error: 'Access denied' });
            return;
        }

        const result = await pool.query(
            `INSERT INTO messages (conversation_id, sender_id, content, message_type, attachment_url, reply_to_message_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
            [conversationId, userId, content || '', messageType, attachmentUrl || null, replyToMessageId || null]
        );

        res.status(201).json({ message: result.rows[0] });
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({ error: 'Failed to send message' });
    }
};

/**
 * Mark messages as read
 * PUT /api/v1/messages/conversations/:conversationId/read
 */
export const markMessagesRead = async (req: Request, res: Response): Promise<void> => {
    try {
        const { conversationId } = req.params;
        const userId = req.user?.userId;
        const { messageId } = req.body;

        await pool.query(
            'SELECT mark_messages_read($1, $2, $3)',
            [conversationId, userId, messageId]
        );

        res.json({ message: 'Messages marked as read' });
    } catch (error) {
        console.error('Mark messages read error:', error);
        res.status(500).json({ error: 'Failed to mark messages as read' });
    }
};

/**
 * Set typing indicator
 * POST /api/v1/messages/conversations/:conversationId/typing
 */
export const setTypingIndicator = async (req: Request, res: Response): Promise<void> => {
    try {
        const { conversationId } = req.params;
        const userId = req.user?.userId;
        const { isTyping } = req.body;

        if (isTyping) {
            await pool.query(
                `INSERT INTO typing_indicators (conversation_id, user_id)
         VALUES ($1, $2)
         ON CONFLICT (conversation_id, user_id) 
         DO UPDATE SET started_at = CURRENT_TIMESTAMP`,
                [conversationId, userId]
            );
        } else {
            await pool.query(
                'DELETE FROM typing_indicators WHERE conversation_id = $1 AND user_id = $2',
                [conversationId, userId]
            );
        }

        res.json({ success: true });
    } catch (error) {
        console.error('Set typing indicator error:', error);
        res.status(500).json({ error: 'Failed to set typing indicator' });
    }
};

/**
 * Get typing users
 * GET /api/v1/messages/conversations/:conversationId/typing
 */
export const getTypingUsers = async (req: Request, res: Response): Promise<void> => {
    try {
        const { conversationId } = req.params;
        const userId = req.user?.userId;

        // Clean old typing indicators (>10 seconds)
        await pool.query(
            `DELETE FROM typing_indicators 
       WHERE conversation_id = $1 AND started_at < NOW() - INTERVAL '10 seconds'`,
            [conversationId]
        );

        const result = await pool.query(
            `SELECT u.id, u.first_name || ' ' || u.last_name as name
       FROM typing_indicators ti
       JOIN users u ON ti.user_id = u.id
       WHERE ti.conversation_id = $1 AND ti.user_id != $2`,
            [conversationId, userId]
        );

        res.json({ typingUsers: result.rows });
    } catch (error) {
        console.error('Get typing users error:', error);
        res.status(500).json({ error: 'Failed to get typing users' });
    }
};

/**
 * Delete message
 * DELETE /api/v1/messages/:messageId
 */
export const deleteMessage = async (req: Request, res: Response): Promise<void> => {
    try {
        const { messageId } = req.params;
        const userId = req.user?.userId;

        await pool.query(
            `UPDATE messages 
       SET is_deleted = true, deleted_at = CURRENT_TIMESTAMP, content = 'Message deleted'
       WHERE id = $1 AND sender_id = $2`,
            [messageId, userId]
        );

        res.json({ message: 'Message deleted' });
    } catch (error) {
        console.error('Delete message error:', error);
        res.status(500).json({ error: 'Failed to delete message' });
    }
};
