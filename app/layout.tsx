import "./globals.css";
import { live, origin } from "@/lib/shop";
// On a slow first visit links may be usable before React has attached handlers.
// Leave browser navigation alone and mark only same-tab storefront requests.
const earlyFeedback = `(()=>{
  let timer;
  const clear=()=>document.getElementById('page-wait')?.remove();
  addEventListener('pageshow',clear);
  const indicate=event=>{
    if(event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    const a=event.target.closest?.('.shop a[href]');
    if(!a||a.target||a.hasAttribute('download')||a.origin!==location.origin||a.hash||a.href===location.href)return;
    clearTimeout(timer);
    clear();
    const note=document.createElement('div');
    note.id='page-wait';
    note.className='navNotice';
    note.setAttribute('role','status');
    note.textContent='Loading…';
    document.body.append(note);
    timer=setTimeout(clear,30000);
  };
  addEventListener('click',indicate);
  addEventListener('veer:ready',()=>{
    removeEventListener('click',indicate);
    clearTimeout(timer);
    clear();
  },{once:true});
})();`;
export const metadata = {
  metadataBase: new URL(origin),
  icons: { apple: "/veer-traders.png" },
  robots: { index: live, follow: true },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script dangerouslySetInnerHTML={{ __html: earlyFeedback }} />
        {children}
      </body>
    </html>
  );
}
