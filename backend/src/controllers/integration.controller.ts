import { Request, Response } from 'express';
import { pool } from '../config/database';
import { ZoomService } from '../services/zoom.service';
import { BigBlueButtonService } from '../services/bbb.service';

/**
 * Get Integration Settings (Masked)
 * GET /api/v1/integrations/settings
 */
export const getIntegrationSettings = async (req: Request, res: Response): Promise<void> => {
    try {
        const result = await pool.query('SELECT id, provider, is_active, updated_at FROM integration_settings');
        res.json({ settings: result.rows });
    } catch (error) {
        console.error('Get integration settings error:', error);
        res.status(500).json({ error: 'Failed to fetch settings' });
    }
};

/**
 * Update Integration Settings
 * POST /api/v1/integrations/settings
 */
export const updateIntegrationSettings = async (req: Request, res: Response): Promise<void> => {
    try {
        const { provider, settings, isActive } = req.body;

        // Upsert settings
        await pool.query(`
            INSERT INTO integration_settings (provider, settings, is_active, updated_at)
            VALUES ($1, $2, $3, NOW())
            ON CONFLICT (provider) DO UPDATE 
            SET settings = $2, is_active = $3, updated_at = NOW()
        `, [provider, settings, isActive]);

        res.json({ message: 'Settings updated successfully' });
    } catch (error) {
        console.error('Update settings error:', error);
        res.status(500).json({ error: 'Failed to update settings' });
    }
};

/**
 * Create Virtual Classroom (Meeting)
 * POST /api/v1/integrations/meetings
 */
export const createVirtualClassroom = async (req: Request, res: Response): Promise<void> => {
    try {
        const { courseId, provider, title, startTime, duration } = req.body;
        const userId = (req.user as any)?.id;
        const userFullName = (req.user as any)?.full_name || 'Instructor';

        // 1. Fetch credentials
        const settingsRes = await pool.query('SELECT settings FROM integration_settings WHERE provider = $1 AND is_active = true', [provider]);
        if (settingsRes.rows.length === 0) {
            res.status(400).json({ error: `Provider ${provider} is not active or configured` });
            return;
        }

        const config = settingsRes.rows[0].settings;
        let meetingData: any = {};

        // 2. Create Meeting via Service
        if (provider === 'zoom') {
            const zoomService = new ZoomService(config.apiKey, config.apiSecret, config.accountId);
            const zoomMeeting = await zoomService.createMeeting(userId, title, startTime, duration);

            meetingData = {
                meetingId: zoomMeeting.id,
                joinUrl: zoomMeeting.join_url,
                moderatorUrl: zoomMeeting.start_url,
                password: zoomMeeting.password
            };
        } else if (provider === 'bbb') {
            const bbbService = new BigBlueButtonService(config.url, config.secret);
            const meetingId = `bbb_${courseId}_${Date.now()}`;
            const bbbMeeting = await bbbService.createMeeting(meetingId, title);

            if (bbbMeeting.error) { throw new Error(bbbMeeting.error); }

            meetingData = {
                meetingId: bbbMeeting.meetingID,
                moderatorUrl: bbbService.getJoinUrl(bbbMeeting.meetingID, userFullName, 'moderator', bbbMeeting.moderatorPW),
                joinUrl: bbbService.getJoinUrl(bbbMeeting.meetingID, 'Student', 'attendee', bbbMeeting.attendeePW), // This URL is dynamic per user usually
                attendeePW: bbbMeeting.attendeePW
            };
        } else {
            res.status(400).json({ error: 'Unsupported provider' });
            return;
        }

        // 3. Save to DB
        await pool.query(`
            INSERT INTO virtual_classrooms (course_id, provider, meeting_id, title, start_time, duration_minutes, join_url, moderator_url)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        `, [courseId, provider, meetingData.meetingId, title, startTime, duration, meetingData.joinUrl, meetingData.moderatorUrl]);

        res.status(201).json({
            message: 'Virtual classroom created',
            meeting: meetingData
        });

    } catch (error: any) {
        console.error('Create virtual classroom error:', error);
        res.status(500).json({ error: 'Failed to create meeting' });
    }
};
