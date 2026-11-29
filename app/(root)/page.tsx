/* eslint-disable @next/next/no-html-link-for-pages -- these links cross root layouts (full page load by design) */
// Language chooser at "/". Redirects to the remembered or preferred locale;
// without JavaScript it shows two plain links.
const REDIRECT = `(function(){var l="en";try{var s=localStorage.getItem("orrery:locale");if(s==="ar"||s==="en"){l=s}else{var n=(navigator.languages&&navigator.languages[0])||navigator.language||"";if(/^ar\\b/i.test(n))l="ar"}}catch(e){}location.replace("/"+l+"/"+location.search+location.hash)})();`;

export default function RootPage() {
  return (
    <main className="chooser">
      <script dangerouslySetInnerHTML={{ __html: REDIRECT }} />
      <p className="kicker mono">IYC concept demo · عرض مفاهيمي من IYC</p>
      <h1 className="chooser-title">Orrery · مدار</h1>
      <ul className="chooser-links">
        <li>
          <a href="/en/" hrefLang="en" lang="en">
            English
          </a>
        </li>
        <li>
          <a href="/ar/" hrefLang="ar" lang="ar">
            العربية
          </a>
        </li>
      </ul>
    </main>
  );
}
