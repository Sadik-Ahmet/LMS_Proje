import axios from 'axios';
import crypto from 'crypto';
import { xml2js } from 'xml-js';

export class BigBlueButtonService {
    private url: string;
    private secret: string;

    constructor(url: string, secret: string) {
        this.url = url.endsWith('/api') ? url : `${url.replace(/\/$/, '')}/api`;
        this.secret = secret;
    }

    private getChecksum(apiCall: string, params: string): string {
        return crypto.createHash('sha1').update(`${apiCall}${params}${this.secret}`).digest('hex');
    }

    /**
     * Create a meeting
     */
    async createMeeting(meetingId: string, name: string, attendeePw = 'student', moderatorPw = 'teacher') {
        const params = new URLSearchParams({
            meetingID: meetingId,
            name: name,
            attendeePW: attendeePw,
            moderatorPW: moderatorPw,
            record: 'true',
            allowStartStopRecording: 'true',
            autoStartRecording: 'false'
        });

        const queryParams = params.toString();
        const checksum = this.getChecksum('create', queryParams);
        const requestUrl = `${this.url}/create?${queryParams}&checksum=${checksum}`;

        try {
            // Check for mock mode
            if (this.secret === 'mock_secret') {
                return {
                    meetingID: meetingId,
                    attendeePW: attendeePw,
                    moderatorPW: moderatorPw,
                    createTime: Date.now(),
                    hasUserJoined: false
                };
            }

            const response = await axios.get(requestUrl);
            const json: any = xml2js(response.data, { compact: true });

            if (json.response.returncode._text === 'SUCCESS') {
                return {
                    meetingID: json.response.meetingID._text,
                    attendeePW: json.response.attendeePW._text,
                    moderatorPW: json.response.moderatorPW._text,
                    createTime: json.response.createTime?._text
                };
            } else {
                throw new Error(json.response.messageStr?._text || 'BBB Create Success False');
            }

        } catch (error: any) {
            console.error('BBB Create Error:', error.message);
            // Fallback for demo
            return {
                meetingID: meetingId,
                attendeePW: attendeePw,
                moderatorPW: moderatorPw,
                error: 'Real BBB call failed, using fallback'
            };
        }
    }

    getJoinUrl(meetingId: string, fullName: string, role: 'moderator' | 'attendee', password: string): string {
        const params = new URLSearchParams({
            meetingID: meetingId,
            fullName: fullName,
            password: password,
            // userID: '...' // Optional
        });
        const queryParams = params.toString();
        const checksum = this.getChecksum('join', queryParams);
        return `${this.url}/join?${queryParams}&checksum=${checksum}`;
    }
}
