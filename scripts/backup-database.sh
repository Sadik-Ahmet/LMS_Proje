#!/bin/bash
# Daily Database Backup Script

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/lms"
LOG_FILE="/var/log/lms-backup.log"

echo "[$(date)] Starting backup..." >> $LOG_FILE

# Create backup directory
mkdir -p $BACKUP_DIR

# PostgreSQL backup
sudo -u postgres pg_dump lms_db | gzip > $BACKUP_DIR/lms_db_$DATE.sql.gz

if [ $? -eq 0 ]; then
    echo "[$(date)] ✅ Backup successful: lms_db_$DATE.sql.gz" >> $LOG_FILE
else
    echo "[$(date)] ❌ Backup failed!" >> $LOG_FILE
    exit 1
fi

# Delete backups older than 7 days
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete
echo "[$(date)] Old backups cleaned" >> $LOG_FILE

# Optional: Upload to S3/Spaces
# aws s3 cp $BACKUP_DIR/lms_db_$DATE.sql.gz s3://your-backup-bucket/

echo "[$(date)] Backup completed" >> $LOG_FILE
