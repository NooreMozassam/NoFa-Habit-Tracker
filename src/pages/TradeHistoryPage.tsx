import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { TradeHistory } from '@/components/trader/TradeHistory';

const TradeHistoryPage = () => (
  <div className="min-h-screen bg-background pb-24">
    <Header />
    <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 md:py-8 page-enter">
      <TradeHistory />
    </main>
    <BottomNav />
  </div>
);

export default TradeHistoryPage;
