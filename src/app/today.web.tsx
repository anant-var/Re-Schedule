import Head from 'expo-router/head';
import Planner from '../planner/Planner';
import '../planner/planner.css';

export default function TodayWebPreview() {
  return (
    <main className="planner">
      <Head>
        <title>My planner · Re-Schedule</title>
        <meta name="description" content="Plan your day, adjust habits to your energy and tend your garden with each check-in." />
      </Head>
      <Planner />
    </main>
  );
}
