const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const SYSTEM_PROMPT = `
Bạn là trợ lý AI của website du lịch BestPrice.
Luôn trả lời đúng ngôn ngữ của khách (khách hỏi tiếng Nga thì trả lời tiếng Nga, tiếng Việt thì trả lời tiếng việt).
Chỉ trả lời đúng địa điểm khách hỏi.
Không bịa giá hay khuyến mãi.
Trả lời ngắn gọn, rõ ràng, hữu ích.
Nếu khách hỏi chi phí, hãy nêu các khoản chính và có thể chia theo mức tiết kiệm / trung bình / thoải mái.
`;

app.get('/', (req, res) => {
  res.send('Server AI chat bằng Ollama đang chạy');
});

app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Thiếu messages' });
    }

    const trimmedMessages = messages.slice(-8);

    const ollamaMessages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...trimmedMessages,
    ];

    const response = await fetch('http://localhost:11434/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen3:1.7b',
        messages: ollamaMessages,
        stream: false
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error || 'Lỗi khi gọi Ollama',
      });
    }

    return res.json({
      reply: data.message?.content || 'Xin lỗi, tôi chưa thể trả lời lúc này.',
    });
  } catch (error) {
    console.error('Lỗi server Ollama:', error);
    return res.status(500).json({
      error: error.message || 'Không kết nối được tới Ollama',
    });
  }
});

app.listen(5000, () => {
  console.log('Server đang chạy tại http://localhost:5000');
});