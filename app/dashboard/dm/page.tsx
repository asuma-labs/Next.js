import MessagesApp from '../chat/_components/MessagesApp';

// Route lama tetap hidup (termasuk ?to=username dari profil publik),
// isinya aplikasi pesan yang sama dengan /dashboard/chat.
export default function DmPage() {
  return <MessagesApp />;
}
