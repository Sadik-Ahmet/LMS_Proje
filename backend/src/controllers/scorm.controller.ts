import { Request, Response } from 'express';
import { pool } from '../config/database';

/**
 * Get SCORM package
 * GET /api/v1/scorm/:packageId
 */
export const getScormPackage = async (req: Request, res: Response): Promise<void> => {
    try {
        const { packageId } = req.params;

        const result = await pool.query(
            `SELECT * FROM scorm_packages WHERE id = $1 AND is_active = true AND deleted_at IS NULL`,
            [packageId]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ error: 'SCORM package not found' });
            return;
        }

        res.json({ package: result.rows[0] });
    } catch (error) {
        console.error('Get SCORM package error:', error);
        res.status(500).json({ error: 'Failed to fetch SCORM package' });
    }
};

/**
 * Initialize SCORM session
 * POST /api/v1/scorm/:packageId/initialize
 */
export const initializeScorm = async (req: Request, res: Response): Promise<void> => {
    try {
        const { packageId } = req.params;
        const userId = req.user?.userId;

        // Get or create tracking record
        let tracking = await pool.query(
            `SELECT * FROM scorm_tracking 
       WHERE package_id = $1 AND user_id = $2
       ORDER BY attempt_number DESC LIMIT 1`,
            [packageId, userId]
        );

        if (tracking.rows.length === 0) {
            // Create new tracking record
            const result = await pool.query(
                `INSERT INTO scorm_tracking (package_id, user_id, attempt_number)
         VALUES ($1, $2, 1)
         RETURNING *`,
                [packageId, userId]
            );
            tracking = result;
        }

        const trackingData = tracking.rows[0];

        // Return CMI data
        res.json({
            trackingId: trackingData.id,
            cmi: {
                core: {
                    lesson_status: trackingData.cmi_core_lesson_status || 'not attempted',
                    score: {
                        raw: trackingData.cmi_core_score_raw || '',
                        min: trackingData.cmi_core_score_min || '0',
                        max: trackingData.cmi_core_score_max || '100',
                    },
                    total_time: trackingData.cmi_core_total_time || '0000:00:00',
                    lesson_location: trackingData.cmi_core_lesson_location || '',
                },
                suspend_data: trackingData.cmi_suspend_data || '',
            },
        });
    } catch (error) {
        console.error('Initialize SCORM error:', error);
        res.status(500).json({ error: 'Failed to initialize SCORM' });
    }
};

/**
 * Save SCORM data (LMSSetValue)
 * PUT /api/v1/scorm/tracking/:trackingId
 */
export const saveScormData = async (req: Request, res: Response): Promise<void> => {
    try {
        const { trackingId } = req.params;
        const { element, value } = req.body;

        // Map SCORM element to database column
        const updates: any = {
            last_access: new Date(),
        };

        switch (element) {
            case 'cmi.core.lesson_status':
                updates.cmi_core_lesson_status = value;
                break;
            case 'cmi.core.score.raw':
                updates.cmi_core_score_raw = parseFloat(value);
                break;
            case 'cmi.core.score.min':
                updates.cmi_core_score_min = parseFloat(value);
                break;
            case 'cmi.core.score.max':
                updates.cmi_core_score_max = parseFloat(value);
                break;
            case 'cmi.core.lesson_location':
                updates.cmi_core_lesson_location = value;
                break;
            case 'cmi.suspend_data':
                updates.cmi_suspend_data = value;
                break;
            case 'cmi.core.session_time':
                updates.cmi_core_session_time = value;
                // Add to total time
                await pool.query(
                    `UPDATE scorm_tracking 
           SET cmi_core_total_time = add_scorm_times(cmi_core_total_time, $1)
           WHERE id = $2`,
                    [value, trackingId]
                );
                break;
            default:
                // Store in JSON for other elements
                await pool.query(
                    `UPDATE scorm_tracking 
           SET cmi_data = jsonb_set(cmi_data, $1::text[], to_jsonb($2::text))
           WHERE id = $3`,
                    [`{${element}}`, value, trackingId]
                );
                res.json({ success: true });
                return;
        }

        // Build dynamic UPDATE query
        const keys = Object.keys(updates);
        const values = Object.values(updates);
        const setClause = keys.map((key, i) => `${key} = $${i + 1}`).join(', ');

        await pool.query(
            `UPDATE scorm_tracking SET ${setClause} WHERE id = $${keys.length + 1}`,
            [...values, trackingId]
        );

        res.json({ success: true });
    } catch (error) {
        console.error('Save SCORM data error:', error);
        res.status(500).json({ error: 'Failed to save SCORM data' });
    }
};

/**
 * Get SCORM data (LMSGetValue)
 * GET /api/v1/scorm/tracking/:trackingId/element/:element
 */
export const getScormData = async (req: Request, res: Response): Promise<void> => {
    try {
        const { trackingId, element } = req.params;

        const result = await pool.query(
            'SELECT * FROM scorm_tracking WHERE id = $1',
            [trackingId]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ error: 'Tracking not found' });
            return;
        }

        const tracking = result.rows[0];
        let value = '';

        // Map database column to SCORM element
        switch (element) {
            case 'cmi.core.lesson_status':
                value = tracking.cmi_core_lesson_status;
                break;
            case 'cmi.core.score.raw':
                value = tracking.cmi_core_score_raw?.toString() || '';
                break;
            case 'cmi.core.score.min':
                value = tracking.cmi_core_score_min?.toString() || '0';
                break;
            case 'cmi.core.score.max':
                value = tracking.cmi_core_score_max?.toString() || '100';
                break;
            case 'cmi.core.total_time':
                value = tracking.cmi_core_total_time || '0000:00:00';
                break;
            case 'cmi.core.lesson_location':
                value = tracking.cmi_core_lesson_location || '';
                break;
            case 'cmi.suspend_data':
                value = tracking.cmi_suspend_data || '';
                break;
            default:
                // Get from JSON
                const path = element.split('.');
                value = tracking.cmi_data?.[element] || '';
        }

        res.json({ value });
    } catch (error) {
        console.error('Get SCORM data error:', error);
        res.status(500).json({ error: 'Failed to get SCORM data' });
    }
};

/**
 * Terminate SCORM session (LMSFinish)
 * POST /api/v1/scorm/tracking/:trackingId/terminate
 */
export const terminateScorm = async (req: Request, res: Response): Promise<void> => {
    try {
        const { trackingId } = req.params;

        await pool.query(
            `UPDATE scorm_tracking 
       SET last_access = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
            [trackingId]
        );

        res.json({ success: true });
    } catch (error) {
        console.error('Terminate SCORM error:', error);
        res.status(500).json({ error: 'Failed to terminate SCORM' });
    }
};

/**
 * Get user's SCORM progress
 * GET /api/v1/scorm/:packageId/progress
 */
export const getScormProgress = async (req: Request, res: Response): Promise<void> => {
    try {
        const { packageId } = req.params;
        const userId = req.user?.userId;

        const result = await pool.query(
            `SELECT * FROM scorm_tracking 
       WHERE package_id = $1 AND user_id = $2
       ORDER BY attempt_number DESC`,
            [packageId, userId]
        );

        res.json({
            attempts: result.rows,
            totalAttempts: result.rows.length,
        });
    } catch (error) {
        console.error('Get SCORM progress error:', error);
        res.status(500).json({ error: 'Failed to fetch SCORM progress' });
    }
};
