import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ChatbotApp } from '@/components/chat/ChatbotApp';

export default function HomePage() {
  return (
    <ErrorBoundary>
      <ChatbotApp />
    </ErrorBoundary>
  );
}
