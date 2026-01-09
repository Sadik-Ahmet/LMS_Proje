-- TOPRAK YKS Lise Denemeleri Cevap Kağıdı Template
-- Bu şablon görüntüdeki TOPRAK formuna göre yapılandırılmıştır

INSERT INTO omr_templates (name, description, total_questions, answers_per_question, template_config)
VALUES (
  'TOPRAK YKS TYT Formu',
  'TOPRAK Yayıncılık Lise Denemeleri TYT Cevap Kağıdı - 4 bölüm, 46 soru/bölüm formatı',
  184, -- Toplam soru sayısı (46 x 4 sütun)
  5,   -- A, B, C, D, E
  '{
    "formType": "TOPRAK_YKS_TYT",
    "publisher": "TOPRAK Yayıncılık",
    "examType": "TYT",
    "layout": {
      "sections": [
        {
          "name": "Türkçe",
          "code": "TUR",
          "column": 1,
          "questionStart": 1,
          "questionEnd": 46,
          "subSections": [
            {"name": "Türk Dili ve Edebiyatı", "start": 1, "end": 24},
            {"name": "Sosyal Bilimler-1", "start": 25, "end": 46}
          ]
        },
        {
          "name": "Sosyal Bilimler",
          "code": "SOS",
          "column": 2,
          "questionStart": 1,
          "questionEnd": 46,
          "subSections": [
            {"name": "Sosyal Bilimler-2", "start": 1, "end": 46}
          ]
        },
        {
          "name": "Temel Matematik",
          "code": "MAT",
          "column": 3,
          "questionStart": 1,
          "questionEnd": 46,
          "subSections": [
            {"name": "Matematik", "start": 1, "end": 46}
          ]
        },
        {
          "name": "Fen Bilimleri",
          "code": "FEN",
          "column": 4,
          "questionStart": 1,
          "questionEnd": 46,
          "subSections": [
            {"name": "Fen Bilimleri", "start": 1, "end": 46}
          ]
        }
      ]
    },
    "grid": {
      "columns": 4,
      "rowsPerColumn": 46,
      "bubbleSize": 12,
      "bubbleSpacingX": 18,
      "bubbleSpacingY": 14,
      "sectionSpacing": 50
    },
    "studentInfo": {
      "fields": [
        {"name": "MEB/Okul Kodu", "type": "bubbles", "digits": 9},
        {"name": "Öğrenci No", "type": "bubbles", "digits": 6},
        {"name": "TC Kimlik Numarası", "type": "bubbles", "digits": 11},
        {"name": "Ad-Soyad", "type": "bubbles", "characters": 20},
        {"name": "Sınıf/Şube", "type": "bubbles", "digits": 3},
        {"name": "Kitapçık Türü", "type": "option", "options": ["A", "B"]},
        {"name": "Alan", "type": "option", "options": ["SAY", "EA", "SÖZ", "DİL"]}
      ]
    },
    "answerOptions": ["A", "B", "C", "D", "E"],
    "markers": {
      "topLeft": true,
      "topRight": true,
      "bottomLeft": true,
      "bottomRight": true
    }
  }'::jsonb
)
ON CONFLICT DO NOTHING;
