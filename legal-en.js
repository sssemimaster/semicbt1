/* 이용약관·환불정책·개인정보 처리방침의 영어판.
   - 언어는 본 사이트(i18n.js)와 같은 규칙으로 고른다: ?lang= → 저장된 선택 → 기기 언어. 검색 로봇은 한국어를 본다.
   - 한국어 원문을 고치면 여기도 같이 고친다. 해석이 다르면 한국어 원문이 우선한다고 화면에 밝힌다.
   - biz-info.js 다음, 사업자 정보를 채우는 스크립트보다 앞에 넣는다. */
(function () {
  var q = null, saved = null;
  try { q = new URLSearchParams(location.search).get('lang'); } catch (e) {}
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  if (q === 'en' || q === 'ko') { saved = q; try { localStorage.setItem('lang', q); } catch (e) {} }
  var en = saved === 'en';
  if (!saved && !/bot|crawl|spider|slurp|yeti|daum|naver|lighthouse|pagespeed|preview/i.test(navigator.userAgent || '')) {
    var first = String((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase();
    en = !!first && first.indexOf('ko') !== 0;
  }
  var main = document.querySelector('main'), nav = main && main.querySelector('.nav');
  function swap() {
    var a = document.createElement('a'); a.href = '#'; a.textContent = en ? '한국어' : 'English';
    a.onclick = function (e) { e.preventDefault(); try { localStorage.setItem('lang', en ? 'ko' : 'en'); } catch (x) {} var u = new URL(location.href); u.searchParams.set('lang', en ? 'ko' : 'en'); location.replace(u.toString()); };
    main.querySelector('.nav').appendChild(a);
  }
  if (!nav) return;
  if (!en) { swap(); return; }

  var B = window.BIZ || {}, E = B.en || {};
  window.BIZ = Object.assign({}, B, E);
  window.LEGAL_EN = { '상호': 'Business name', '대표자': 'Representative', '사업자등록번호': 'Business registration no.', '통신판매업 신고번호': 'Mail-order business report no.', '사업장 주소': 'Business address', '전화번호': 'Phone', '고객센터 이메일': 'Support email', '호스팅서비스 제공자': 'Hosting providers', '개인정보 보호책임자': 'Privacy officer', '준비 중': 'Coming soon' };

  var HEAD = '<a href="./" class="mut">← Back to SemiSaegim</a><div class="nav"><a href="terms.html">Terms of Service</a><a href="refund.html">Refund Policy</a><a href="privacy.html">Privacy Policy</a></div>';
  var NOTE = '<p class="mut">This English version is provided for convenience. If it differs from the Korean original, the Korean text applies.</p>';
  var P = {
    terms: ['Terms of Service', `
  <p class="mut">Effective: <span data-biz="termsEffective"></span> · Operated by <span data-biz="name"></span></p>${NOTE}
  <div class="card">
    <h2>Article 1 (Purpose)</h2>
    <p>These terms set out the conditions for using "SemiSaegim" (semicarve.com, the "Service"), a semiconductor learning service run by <span data-biz="name"></span>, and the rights and duties of the operator and users.</p>
    <h2>Article 2 (Definitions)</h2>
    <ul>
      <li>An "account" is the unit that identifies a user, created by Google login.</li>
      <li>A "token" is a prepaid unit used only inside the Service to open paid content. "Free tokens" are received for check-ins, study missions, and signing up; "paid tokens" are bought with money.</li>
      <li>To "unlock" is to spend tokens to open paid content, such as advanced theory or equipment labs, on that account.</li>
      <li>A "pass" is a paid product that lets you view, for a set period, all the paid content that can otherwise be unlocked with tokens.</li>
    </ul>
    <h2>Article 3 (Effect and changes)</h2>
    <p>These terms take effect when posted in the Service. Changes are announced 7 days before they apply; changes that are important or unfavorable to users are announced 30 days before.</p>
    <h2>Article 4 (Accounts)</h2>
    <p>An account is for its owner only and may not be transferred, shared, or sold. Users are responsible for managing their account information and must tell the operator at once if they learn of misuse.</p>
    <h2>Article 5 (Tokens)</h2>
    <ol>
      <li>Free tokens: 1 a day for completing the daily study mission and checking in, and 15 welcome tokens 24 hours after signing up. You can hold up to 30; anything above that limit is not granted. The conditions may change with the Service's circumstances, and changes are announced in advance.</li>
      <li>Paid tokens can be bought at the price shown on the purchase screen (VAT included) and do not expire.</li>
      <li>Tokens cannot be exchanged for cash, moved to another account, or sold. Unlocking uses free tokens first, then paid tokens for the rest.</li>
      <li>Refunds follow the <a href="refund.html">Refund Policy</a>.</li>
      <li>If you delete your account, remaining free and paid tokens are lost. Paid tokens that qualify for a refund must be claimed before deletion. Payment and unlock records are kept as required by law.</li>
    </ol>
    <h2>Article 6 (Unlocking)</h2>
    <p>Once unlocked with tokens on an account, content stays available for as long as the Service is provided. A bundle unlock leaves out items you have already opened and charges only for the rest. Unlocked content is for personal study only; copying, redistributing, or selling it is prohibited. Some content chosen by the operator (free previews) can be viewed without tokens just by logging in, and the operator may change which content this covers.</p>
    <h2>Article 6-2 (Lounge posts)</h2>
    <p>The Lounge is a board for cheers, chat, ideas, and bug reports. Anyone can read it; writing, liking, and reporting require login. Only the nickname you choose is shown.</p>
    <p>Posts that infringe the rights of others (defamation, invasion of privacy, etc.), personal information, abuse, advertising, flooding, illegal content, and posts impersonating the operator are not allowed. The operator may hide or delete them without notice.</p>
    <p>If a post infringes your rights, press Report on the post or contact customer support with an explanation to request deletion or publication of a rebuttal. The operator will take the necessary measures, such as deletion or a temporary block, without delay and notify the requester and the author. If it is hard to decide whether rights were infringed or a dispute is expected, the post may be hidden temporarily for up to 30 days. A post reported by several accounts is hidden automatically until the operator reviews it.</p>
    <p>The author of a hidden or deleted post may object through customer support. Authors are responsible for their posts, and ideas may be freely used to improve the service.</p>
    <h2>Article 6-3 (Passes)</h2>
    <ol>
      <li>There is a 30-day pass (₩4,900) and a 90-day pass (₩11,900), VAT included. A pass runs for 30 or 90 days from the time payment is completed.</li>
      <li>While a pass is running you can view all advanced theory, equipment labs and job experiences that can be unlocked with tokens, including paid content added during the period. If any content is ever left out of the pass, this is shown on the purchase screen beforehand.</li>
      <li>A pass is a one-time payment. It is not renewed or charged again automatically. If you buy another pass while one is running, it starts when the current one ends.</li>
      <li>When the period ends, content opened by the pass is locked again. Content you unlocked with tokens and your remaining tokens are not affected.</li>
      <li>You may end a pass at any time during its period and request a refund for the time left. The <a href="refund.html">Refund Policy</a> sets out how it is calculated.</li>
      <li>If you delete your account, the time left on a pass is lost. Request any refund before deleting.</li>
    </ol>
    <h2>Article 7 (Restrictions on use)</h2>
    <p>Users must not earn missions or tokens with automated programs, collect free tokens through multiple accounts, or call the Service abnormally to get around locks. If a violation is confirmed, the operator may take back tokens obtained unfairly and restrict use.</p>
    <h2>Article 8 (Copyright)</h2>
    <p>Copyright in the Service's text, figures, code, and labs belongs to the operator.</p>
    <h2>Article 9 (Changes to and suspension of the Service)</h2>
    <p>The operator may change or temporarily suspend the Service when needed for its operation. If the Service is to end, this is announced 30 days in advance, and paid tokens unused at that point are refunded, less the amount already used, and passes are refunded for the time left.</p>
    <h2>Article 10 (Disclaimer)</h2>
    <p>Learning content is reference material and does not guarantee employment or exam results. The operator is not liable for damage from causes it cannot control, such as natural disasters or failures of external services (Google, payment providers, and so on). Damage caused by the operator's intent or gross negligence is an exception.</p>
    <h2>Article 11 (Inquiries and disputes)</h2>
    <p>Send inquiries to the support contact in the business information below; we reply after checking. Disputes about these terms are governed by the laws of the Republic of Korea, and the competent court is determined by the Civil Procedure Act.</p>
    <h2>Business information</h2>
    <table id="bizTable"></table>
    <p class="mut">Addendum: these terms take effect on <span data-biz="termsEffective"></span>.</p>
  </div>`],
    refund: ['Refund Policy', `
  <p class="mut">Effective: <span data-biz="refundEffective"></span> · This policy is part of the <a href="terms.html">Terms of Service</a>.</p>${NOTE}
  <div class="card">
    <p>Passes and paid tokens have different refund rules. Refunds are requested on screen, and up to 2 per account per 30 days (passes and tokens combined) are processed instantly. A reason must be given with the request. There is no cancellation fee.</p>
    <h2>Passes</h2>
    <p>As long as time is left on a pass, you may end it and request a refund at any time.</p>
    <table>
      <tr><th>Case</th><th>Refund</th></tr>
      <tr><td>Within 7 days of payment, and no paid content has been opened with the pass</td><td>Full refund</td></tr>
      <tr><td>Any other case with time left</td><td>Amount paid × days left ÷ total days (fractions of a won are dropped). The day use starts counts as one day</td></tr>
      <tr><td>A pass bought in advance that has not started yet</td><td>Full refund</td></tr>
      <tr><td>The period has ended</td><td>No refund (no days left)</td></tr>
    </table>
    <table class="ex">
      <tr><th>Pass</th><th>Day of refund</th><th>Refund</th></tr>
      <tr><td>30 days, ₩4,900</td><td>Day 1, after opening content</td><td>₩4,736</td></tr>
      <tr><td>30 days, ₩4,900</td><td>Day 10, after opening content</td><td>₩3,266</td></tr>
      <tr><td>90 days, ₩11,900</td><td>Day 30</td><td>₩7,933</td></tr>
    </table>
    <p>A refunded pass closes right away, and any pass bought after it starts that much earlier.</p>
    <h2>Paid tokens</h2>
    <p>You can request a refund within 7 days of payment. Tokens you have used are counted at the regular price (₩200 each) and deducted from the amount paid, and the rest is returned. Tokens already spent on unlocking cannot be refunded.</p>
    <table>
      <tr><th>Case</th><th>Refund</th></tr>
      <tr><td>Within 7 days of payment, no paid tokens from that order used</td><td>Full refund</td></tr>
      <tr><td>Within 7 days, some tokens used for unlocking</td><td>Remaining paid tokens are refunded; used tokens are counted at ₩200 each (regular price) and deducted from the amount paid (once per order). If nothing is left after the deduction, no refund is possible</td></tr>
      <tr><td>Tokens spent on unlocking</td><td>Not refundable (provision of the content is considered to have begun)</td></tr>
      <tr><td>Free tokens (check-in, mission, welcome)</td><td>Not eligible</td></tr>
      <tr><td>More than 7 days after payment</td><td>Not refundable (refunds when the Service ends follow Article 9 of the <a href="terms.html">Terms of Service</a>)</td></tr>
    </table>
    <h3>Token examples</h3>
    <p>Unlocking uses free tokens first, then paid tokens. Refund = order amount − used tokens × ₩200. Used tokens are counted at the regular price of the most expensive pack (₩200 each) to prevent refunds that only take advantage of the discount on large packs.</p>
    <table class="ex">
      <tr><th>Order</th><th>Used</th><th>Left</th><th>Refund</th></tr>
      <tr><td>15 for ₩3,000</td><td>0</td><td>15</td><td>₩3,000</td></tr>
      <tr><td>15 for ₩3,000</td><td>10</td><td>5</td><td>₩1,000</td></tr>
      <tr><td>40 for ₩7,500</td><td>10</td><td>30</td><td>₩5,500</td></tr>
      <tr><td>100 for ₩17,000</td><td>15</td><td>85</td><td>₩14,000</td></tr>
    </table>
    <h2>Rules for both passes and tokens</h2>
    <table>
      <tr><th>Case</th><th>Refund</th></tr>
      <tr><td>What was bought differs from what was displayed or advertised, or from the contract</td><td>The order can be withdrawn within 3 months of delivery and within 30 days of learning of the difference (Article 17, Act on the Consumer Protection in Electronic Commerce)</td></tr>
      <tr><td>A minor paid without the consent of a legal representative</td><td>The minor or the legal representative can cancel the payment (Article 5, Civil Act). Please contact support</td></tr>
      <tr><td>Our error caused a duplicate payment, or tokens or a pass were not provided</td><td>Full refund regardless of time or use</td></tr>
      <tr><td>Already refunded twice within 30 days</td><td>Cannot be requested on screen. Contact support and it is processed after checking (the limit lifts 30 days after the first refund)</td></tr>
    </table>
    <h2>How to request a refund</h2>
    <p>In the Service, open the account menu → Payment history · Refunds → Request refund. The request screen shows the expected refund and how it was worked out (tokens used and the deduction, or the pass period and days left). Choose a reason (or write one under Other), check the notice, and submit. Once confirmed, those tokens are deducted immediately (or the pass closes immediately) and the payment is canceled to the original payment method. Depending on the card company or payment method, it may take a few days for the money to arrive. If you are over the limit of 2 per 30 days or it does not work on screen, contact support.</p>
    <h2>Business information</h2>
    <table id="bizTable"></table>
  </div>`],
    privacy: ['Privacy Policy', `
  <p class="mut">Effective: <span data-biz="privacyEffective"></span> (previous version effective: December 24, 2026) · This site collects personal information only when you use the optional Google login. Without logging in, your study records are stored only on your device (browser) and are not sent to a server. Statistics on visitor numbers are collected whether or not you log in (see section 6).</p>${NOTE}
  <div class="card">
    <h2>1. What we collect and why</h2>
    <table>
      <tr><th>Google account information</th><td>Name, email address, profile photo URL, unique account ID — to confirm login and show the account screen</td></tr>
      <tr><th>Study records</th><td>Check-in dates, daily study records (titles of theory read, question topics, counts), wrong-answer notes, solving statistics, favorites — synced so you can continue on several devices</td></tr>
      <tr><th>Payment, pass and token information</th><td>Order number, payment amount, time and status, refund records (including reason and note), token grants, use and unlocks, pass periods and the time a pass was first used — to process payments and refunds, manage passes, tokens and unlocks, and prevent abuse. Card numbers and other payment-method details are handled by the payment provider and are not stored by the operator.</td></tr>
      <tr><th>Lounge posts</th><td>Nickname, message, time written, like and report records, unique account ID — to run the board and prevent flooding and abuse. Other users see only the nickname and message. Posts are public, so do not include your name, contact details, or other personal information.</td></tr>
      <tr><th>Mini game ranking</th><td>Nickname, score, time recorded, a random identifier created on your device (only a hashed value is stored) — to show the ranking and prevent flooding and abuse. No login is needed, and nicknames and scores are public. Records below the top 500 are deleted; contact customer support to have yours removed.</td></tr>
      <tr><th>Study events recorded on the server</th><td>While logged in, identifiers and times of theory read and questions solved (to judge the daily mission), and dates check-in rewards were received (to prevent duplicates)</td></tr>
    </table>
    <p class="mut">These items are not used for advertising or marketing and are not sold or provided to third parties, except for the outsourcing of payment processing (section 3). Passwords are managed by Google and this site cannot see them.</p>

    <h2>2. How long we keep it</h2>
    <p>Until you delete your account records or ask for them to be deleted. After logging in, pressing <b>"Delete my records saved to the account"</b> on the My account screen deletes the stored records immediately.</p>
    <p>Lounge posts are kept until the author deletes them or deletes the account records. Deleting account records also deletes that account's posts, likes, and reports.</p>
    <p>Payment and refund records are kept as required by the Act on the Consumer Protection in Electronic Commerce and then destroyed: 5 years for contract and withdrawal records, 5 years for payment and supply records, and 3 years for consumer complaint and dispute records. When an account is deleted, study events and remaining tokens on the server are erased, and orders, the token ledger, unlock and pass records are kept for those periods. Check-in reward records are kept for 1 year after deletion to prevent repeatedly rejoining with the same account to collect free tokens.</p>

    <h2>3. Outsourcing and overseas transfer</h2>
    <table>
      <tr><th>Processor</th><td>NICE Payments Co., Ltd.</td></tr>
      <tr><th>Work outsourced</th><td>Processing and refunding credit card and other payments</td></tr>
      <tr><th>Retention</th><td>Until the outsourcing contract ends or for the period required by law</td></tr>
    </table>
    <table>
      <tr><th>Recipient</th><td>Google LLC (Firebase authentication and database)</td></tr>
      <tr><th>Country, time, method</th><td>United States and other countries where Google servers are located · at login and sync · over the network</td></tr>
      <tr><th>Items transferred</th><td>The Google account information and study records in section 1</td></tr>
      <tr><th>Purpose, retention</th><td>Login and record storage · same as section 2</td></tr>
    </table>
    <table>
      <tr><th>Recipient</th><td>Cloudflare, Inc. (server and database operation)</td></tr>
      <tr><th>Country, time, method</th><td>United States and other countries where Cloudflare servers are located · when token, payment, and unlock features are used after login · over the network</td></tr>
      <tr><th>Items transferred</th><td>Unique account ID, payment, pass, token and unlock records, study events, Lounge posts</td></tr>
      <tr><th>Purpose, retention</th><td>Token and payment processing · same as section 2</td></tr>
    </table>
    <p class="mut">If you do not want overseas transfer, you can use the site as it is without logging in.</p>

    <h2>4. Your rights</h2>
    <p>You can check and delete your information at any time. You can log out and delete records yourself in the app, and you can also disconnect your Google account in <a href="https://myaccount.google.com/connections" target="_blank" rel="noopener">Google account settings</a>.</p>

    <h2>5. Security</h2>
    <p>Security rules limit stored records so that only your own account can read and write them, and data is encrypted in transit (HTTPS). Token and payment records are handled only for your own requests that pass login authentication, and the payment secret key is kept only as a server secret.</p>

    <h2>6. Visit statistics</h2>
    <p>To improve the Service, we collect visit statistics with Cloudflare Web Analytics. It uses no cookies and does not identify individuals; we see only aggregate information such as page views, country, device and browser type, and referrer. It is not linked to login information or study records.</p>
    <p>We also collect visit statistics (page views, time spent, device and browser type, approximate region, traffic source, and so on) with Google Tag Manager and Google Analytics. Google may use cookies in this process, and personally identifying information such as name or email is not sent. If you do not want this, you can use the <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">Google Analytics opt-out browser add-on</a> or block cookies in your browser.</p>

    <h2>7. Advertising</h2>
    <p>This site shows ads through Google AdSense. Third-party vendors, including Google, may use cookies to serve ads based on your previous visits. You can turn off personalized ads in <a href="https://adssettings.google.com" target="_blank" rel="noopener">Google Ads Settings</a>, and opt out of third-party vendors' cookies for personalized advertising at <a href="https://www.aboutads.info" target="_blank" rel="noopener">aboutads.info</a>. How Google uses advertising cookies is described in <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener">Google's advertising policy</a>.</p>

    <h2>8. Error reports</h2>
    <p>If you use the 🚨 report feature while solving questions, the question's number and content and what you write in the report are stored in Supabase (an overseas server) and used only to check and fix errors. Reports are not linked to login information, so please do not include personal information such as your name or contact details.</p>

    <h2>9. Contact</h2>
    <p>Please send privacy inquiries and deletion requests to the privacy officer by email.</p>
    <table>
      <tr><th>Privacy officer</th><td><span data-biz="privacyOfficer"></span></td></tr>
      <tr><th>Email</th><td><span data-biz="email"></span></td></tr>
    </table>
    <p class="mut">If this policy changes, we announce it on this page with the new effective date.</p>
  </div>`]
  };
  var k = main.getAttribute('data-legal'), p = P[k]; if (!p) return;
  document.documentElement.lang = 'en'; document.title = p[0] + ' | SemiSaegim';
  main.innerHTML = HEAD + '<h1>' + p[0] + '</h1>' + p[1];
  swap();
})();
