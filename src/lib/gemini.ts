import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const generateLessonPlan = async (inputs: any, style: string) => {
  const prompt = `
    أنت خبير تربوي جزائري رفيع المستوى. قم بتوليد مذكرة درس (Fiche de préparation) احترافية حسب المنهاج الجزائري الجديد (الجيل الثاني).
    
    المعلومات الأساسية للمذكرة:
    - الأستاذ: ${inputs.teacherName}
    - المؤسسة: ${inputs.school}
    - المادة: ${inputs.material}
    - المستوى: ${inputs.level}
    - المقطع التعلمي: ${inputs.section}
    - الميدان: ${inputs.field}
    - المورد المعرفي (أو Projet/Sequence): ${inputs.source}
    - الكفاءة الختامية/المستهدفة: ${inputs.competence}
    - النمط المختار: ${style}
    - ملاحظات إضافية من الأستاذ: ${inputs.notes || "لا توجد"}

    متطلبات المذكرة:
    1. ترويسة متكاملة بجميع البيانات.
    2. جدول سير الدرس مقسم إلى مراحل: (وضعية الانطلاق، بناء التعلمات، التقويم/الاستثمار).
    3. لكل مرحلة حدد: الأنشطة التعليمية التعلمية، السندات والوسائل، مؤشرات الكفاءة، والزمن المقدر.
    4. استخدم لغة أكاديمية تربوية دقيقة متوافقة مع مادة ${inputs.material}.
    5. إذا كانت المادة (فرنسية أو إنجليزية) استخدم المصطلحات الخاصة بها.

    قم بإرجاع النتيجة بصيغة JSON حصراً بهذا الهيكل:
    {
      "header": {
        "school": "...",
        "teacher": "...",
        "subject": "...",
        "level": "...",
        "module": "...",
        "field": "...",
        "topic": "...",
        "competence": "..."
      },
      "phases": [
        {
          "title": "...",
          "duration": "...",
          "intent": "...",
          "teacherActivity": "...",
          "studentActivity": "...",
          "indicators": "..."
        }
      ]
    }
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    }
  });

  return JSON.parse(response.text);
};

export const generateExam = async (inputs: any, exercises: any[]) => {
  const prompt = `
    قم بتوليد موضوع ${inputs.type} (فرض/اختبار) للمستوى ${inputs.level} في مادة ${inputs.material}.
    المؤسسة: ${inputs.school}
    التوقيت: ${inputs.duration}
    
    المحتوى المطلوب:
    ${exercises.map((ex, i) => `التمرين ${i+1}: مقطع ${ex.section}, كفاءة ${ex.competence}`).join('\n')}
    ${inputs.hasSituational ? "إضافة وضعية إدماجية." : ""}

    يجب أن تتبع الورقة المعايير الرسمية الجزائرية في التنظيم والتنقيط.
    الرد يجب أن يكون بتنسيق Markdown.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });

  return response.text;
};

export const correctStudentPaper = async (paperUrl: string, modelAnswer: string, scoring: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        { text: `قم بتصحيح ورقة التلميذ هذه بناءً على الإجابة النموذجية: ${modelAnswer} وتوزيع النقاط التالي: ${scoring}. قم بقراءة خط اليد وتقديم العلامات الجزئية والملاحظات وتحديد الأخطاء.` },
        { inlineData: { mimeType: "image/jpeg", data: await fetchImageAsBase64(paperUrl) } }
      ]
    }
  });

  return response.text;
};

async function fetchImageAsBase64(url: string): Promise<string> {
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
