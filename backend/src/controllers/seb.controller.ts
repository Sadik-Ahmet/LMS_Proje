import { Request, Response } from 'express';
import { js2xml } from 'xml-js';
import { pool } from '../config/database';

/**
 * Generate SEB Configuration for an Exam
 * GET /api/v1/seb/config/:examId
 */
export const generateSebConfig = async (req: Request, res: Response): Promise<void> => {
    try {
        const { examId } = req.params;

        // Fetch exam details to get the Start URL (frontend exam page)
        const examResult = await pool.query('SELECT title, exam_code FROM exams WHERE id = $1', [examId]);

        if (examResult.rows.length === 0) {
            res.status(404).json({ error: 'Exam not found' });
            return;
        }

        const exam = examResult.rows[0];
        // In a real app, this URL should point to the frontend exam entry page
        const startUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/exam/${examId}/start`;

        // Build XML using non-compact format to ensure correct order of elements (key, value, key, value...)
        const dictElements = [];

        const configElements = [
            { key: 'originatorVersion', type: 'string', value: 'SEB_Win_3.7.0' },
            { key: 'startURL', type: 'string', value: startUrl },
            { key: 'sendBrowserExamKey', type: 'boolean', value: true },
            { key: 'showTaskBar', type: 'boolean', value: false },
            { key: 'showReloadButton', type: 'boolean', value: true },
            { key: 'showTime', type: 'boolean', value: true },
            { key: 'quitURL', type: 'string', value: `${startUrl}/finish` },
            { key: 'browserViewMode', type: 'integer', value: 1 }
        ];

        for (const el of configElements) {
            // <key>...</key>
            dictElements.push({
                type: 'element',
                name: 'key',
                elements: [{ type: 'text', text: el.key }]
            });

            // <string>...</string> or <true/> or <integer>...</integer>
            if (el.type === 'string') {
                dictElements.push({
                    type: 'element',
                    name: 'string',
                    elements: [{ type: 'text', text: String(el.value) }]
                });
            } else if (el.type === 'integer') {
                dictElements.push({
                    type: 'element',
                    name: 'integer',
                    elements: [{ type: 'text', text: String(el.value) }]
                });
            } else if (el.type === 'boolean') {
                dictElements.push({
                    type: 'element',
                    name: el.value ? 'true' : 'false'
                });
            }
        }

        const finalObj = {
            declaration: { attributes: { version: '1.0', encoding: 'UTF-8' } },
            elements: [
                {
                    type: 'doctype',
                    doctype: 'plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"'
                },
                {
                    type: 'element',
                    name: 'plist',
                    attributes: { version: '1.0' },
                    elements: [
                        {
                            type: 'element',
                            name: 'dict',
                            elements: dictElements
                        }
                    ]
                }
            ]
        };

        const xml = js2xml(finalObj, { compact: false, spaces: 4 });

        res.header('Content-Type', 'application/seb');
        res.header('Content-Disposition', `attachment; filename="exam_${exam.exam_code}.seb"`);
        res.send(xml);

    } catch (error) {
        console.error('Generate SEB Config error:', error);
        res.status(500).json({ error: 'Failed to generate config' });
    }
};
