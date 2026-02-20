export interface TopicGroup {
  name: string;
  emoji: string;
  queries: string[];     // Brave Search queries
  sites?: string[];      // optional site: filters (added to query)
  arxiv?: string;        // arXiv query (Lucene syntax)
}

export const TOPIC_GROUPS: TopicGroup[] = [
  {
    name: "AI Player",
    emoji: "🤖",
    queries: [
      '"Anthropic" OR "Claude AI" OR "Claude Opus" OR "Claude Sonnet"',
      '"OpenAI" OR "ChatGPT" OR "GPT-4" OR "GPT-5"',
      '"Google Gemini" OR "Google DeepMind" OR "Gemini Pro"',
    ],
    sites: ["linkedin.com", "xing.com"],
    arxiv: "ti:LLM OR abs:large+language+model",
  },
  {
    name: "KI Automatisierung",
    emoji: "⚙️",
    queries: [
      '"AI Agents" OR "Agentic AI" OR "KI Automatisierung" OR "AI Automation"',
      '"RAG" OR "Agentic RAG" OR "Enterprise RAG" OR "RAGAS" OR "RAG Evaluierung"',
    ],
    sites: ["linkedin.com", "xing.com"],
    arxiv: "ti:RAG OR ti:retrieval+augmented OR ti:agentic",
  },
  {
    name: "NewLaw",
    emoji: "⚖️",
    queries: [
      '"NewLaw" OR "New Law" OR "Harvey AI" OR "DLA Piper"',
      '"Legal AI" OR "Legal Tech" OR "KI Recht" OR "AI Law"',
    ],
    sites: ["linkedin.com", "xing.com"],
    arxiv: "ti:legal AND abs:AI",
  },
  {
    name: "OMNINET",
    emoji: "🔧",
    queries: [
      '"OMNITRACKER" OR "OMNINET"',
    ],
    sites: ["linkedin.com", "xing.com"],
  },
];
