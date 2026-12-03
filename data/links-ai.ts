import { SparklesIcon } from "@heroicons/react/24/solid";

export const metaAiChatbot = {
  title: "Ask MeshAI",
  desc: "Chatbot that answers your queries using contextual retrieval built on RAG",
  link: "/ai/chatbot",
};
export const metaAiLlmsTxt = {
  title: "LLMs.txt",
  desc: "AI-friendly documentation file for code editors like Cursor",
  link: "/ai/llms-txt",
};
export const metaAiMcp = {
  title: "Mesh MCP",
  desc: "Keyless remote MCP server: search and read Mesh docs from your editor",
  link: "/ai/mcp",
};
export const metaAiAgents = {
  title: "Mesh for AI Agents",
  desc: "One page with what coding agents need to build on Mesh: packages, versions and canonical snippets",
  link: "/ai/agents",
};
export const metaAiSkills = {
  title: "Agent Skills",
  desc: "AI skills that give your coding assistant deep knowledge of Mesh SDK packages",
  link: "/ai/skills",
};

export const linksAi = [metaAiAgents, metaAiSkills, metaAiChatbot, metaAiLlmsTxt, metaAiMcp];

export const metaAi = {
  title: "Mesh AI Features",
  desc: "AI tools to help you work with Mesh faster",
  link: "/ai",
  icon: SparklesIcon,
  items: linksAi,
};
