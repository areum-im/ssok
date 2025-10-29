// import { GoogleGenerativeAI } from "@google/generative-ai";
// import { NextResponse } from "next/server";

// // POST 요청을 처리하는 함수를 export 합니다.
// export async function POST(req) {
//   // 1. 숨겨둔 API 키를 .env.local 파일에서 안전하게 가져옵니다.
//   const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
//   const model = genAI.getGenerativeModel({ model: "gemini-pro" });

//   // 2. try-catch 블록으로 오류 발생에 대비합니다.
//   try {
//     // 3. 프론트엔드에서 보낸 요청(req) 본문에서 'prompt'를 추출합니다.
//     const { prompt } = await req.json();

//     // 4. 추출한 prompt를 Gemini 모델에게 보내고 결과를 기다립니다.
//     const result = await model.generateContent(prompt);
//     const response = await result.response;
//     const text = response.text();

//     // 5. 성공적으로 받은 답변(text)을 프론트엔드에 다시 보내줍니다.
//     return NextResponse.json({ text });

//   } catch (error) {
//     // 6. 만약 과정 중에 오류가 발생하면, 어떤 오류인지 서버에 기록하고
//     console.error("Gemini API Error:", error);
//     //    프론트엔드에는 에러가 발생했다는 메시지를 보냅니다.
//     return NextResponse.json({ error: "Gemini API 요청에 실패했습니다." }, { status: 500 });
//   }
// }
