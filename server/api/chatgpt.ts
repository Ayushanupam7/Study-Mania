const callChatGPTAPI = async (prompt: string): Promise<string> => {
  const response = await fetch('/api/chatgpt', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prompt }),
  });
  
  if (!response.ok) {
    throw new Error('Failed to get response');
  }
  
  const data = await response.json();
  return data.text;
};