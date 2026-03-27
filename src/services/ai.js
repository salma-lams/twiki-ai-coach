// Mock AI Service for Testing
const SLEEP = (ms) => new Promise(res => setTimeout(res, ms));

export const aiService = {
  chat: async (messages, profile) => {
    await SLEEP(1000);
    const lastUserMsg = messages[messages.length - 1]?.content || "";
    return `That sounds like a healthy way to approach things, ${profile?.full_name || 'Friend'}! 🌿 Keep focused on your goals.`;
  },

  analyzeJournal: async (text) => {
    await SLEEP(1500);
    return {
      mood: "positive",
      mood_score: 8,
      emotions: ["inspired", "calm"],
      insights: "It seems like you're finding balance in your daily routine.",
      suggestion: "Try a 5-minute deep breathing exercise before bed.",
      affirmation: "I am growing stronger and more mindful every day."
    };
  },

  prioritizeTasks: async (tasks) => {
    await SLEEP(1000);
    return tasks.map((t, i) => ({
      id: t.id,
      priority: i === 0 ? 'high' : 'medium',
      suggested_time: i === 0 ? 'morning' : 'afternoon',
      reason: "Aligned with your focus areas."
    }));
  },

  getDailyMotivation: async (profile) => {
    await SLEEP(500);
    return `Rise and shine, ${profile?.full_name || 'Friend'}! 🌿 Today is a perfect opportunity to take one step closer to your wellness goals. Remember: consistency is key.`;
  },
};
