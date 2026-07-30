/* ============================================================
   Gaming Hub MA - Visitor Tracker & Auto WhatsApp Notifier
   يتشغل أوتوماتيك ملي يدخل كلاياﻥ عبر رابط خاص
   ============================================================ */

(function () {
  'use strict';

  // ─── رقمك اللي غادي تتوصل ليه الرسالة ───
  const OWNER_WHATSAPP = '212693889253'; // رقم المغرب ديالك

  // ─── الأرقام اللي على الموقع ───
  const WA_MOROCCO = '212693889253';
  const WA_SPAIN   = '34643744122';

  // ─── ما يشتغلش أكثر من مرة ───
  const SESSION_KEY = 'ghma_visitor_tracked';

  // ─── نشوفو واش جاء عبر رابط خاص ───
  function hasSpecialRef() {
    const params = new URLSearchParams(window.location.search);
    // يشتغل إذا كان في الرابط: ?ref=xxx أو ?utm_source=xxx أو ?from=xxx أو أي بارام
    return (
      params.has('ref') ||
      params.has('utm_source') ||
      params.has('utm_campaign') ||
      params.has('from') ||
      params.has('src') ||
      params.has('via')
    );
  }

  // ─── نجيبو معلومات الزبون ───
  async function getVisitorInfo() {
    try {
      const res = await fetch('https://ipapi.co/json/', { cache: 'no-store' });
      if (!res.ok) throw new Error('ip-api fail');
      const d = await res.json();
      return {
        ip:      d.ip       || 'غير معروف',
        city:    d.city     || 'غير معروف',
        region:  d.region   || '',
        country: d.country_name || d.country || 'غير معروف',
        isp:     d.org      || '',
        timezone: d.timezone || '',
      };
    } catch (_) {
      // fallback بدون IP
      return { ip: 'غير معروف', city: 'غير معروف', region: '', country: 'غير معروف', isp: '', timezone: '' };
    }
  }

  // ─── نبنيو رسالة الواتساب ───
  function buildMessage(info, refSource) {
    const now = new Date();
    const timeStr = now.toLocaleString('ar-MA', {
      timeZone: info.timezone || 'Africa/Casablanca',
      dateStyle: 'full',
      timeStyle: 'short'
    });

    const lines = [
      `🔔 *زبون جديد دخل للموقع!*`,
      ``,
      `🔗 *المصدر:* ${refSource || 'رابط مباشر'}`,
      `📍 *المدينة:* ${info.city}${info.region ? ' - ' + info.region : ''}`,
      `🌍 *الدولة:* ${info.country}`,
      `🌐 *الـ IP:* ${info.ip}`,
      info.isp ? `📡 *الـ ISP:* ${info.isp}` : '',
      `🕐 *الوقت:* ${timeStr}`,
      ``,
      `📞 *أرقام الموقع:*`,
      `  🇲🇦 ${WA_MOROCCO}`,
      `  🇪🇸 ${WA_SPAIN}`,
      ``,
      `✅ تابع معاه بسرعة!`,
    ].filter(Boolean).join('\n');

    return lines;
  }

  // ─── نصنعو modal جميل يظهر للزبون ───
  function injectStyles() {
    if (document.getElementById('vt-styles')) return;
    const style = document.createElement('style');
    style.id = 'vt-styles';
    style.textContent = `
      #vt-overlay {
        position: fixed; inset: 0; z-index: 99999;
        background: rgba(0,0,0,0.72);
        backdrop-filter: blur(8px);
        display: flex; align-items: center; justify-content: center;
        opacity: 0; transition: opacity 0.4s ease;
        pointer-events: none;
      }
      #vt-overlay.vt-show {
        opacity: 1; pointer-events: all;
      }
      #vt-card {
        background: linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 60%, #16213e 100%);
        border: 1px solid rgba(0,230,118,0.25);
        border-radius: 20px;
        padding: 36px 32px 28px;
        max-width: 420px;
        width: 90%;
        text-align: center;
        box-shadow: 0 0 60px rgba(0,230,118,0.12), 0 20px 60px rgba(0,0,0,0.6);
        transform: translateY(30px) scale(0.96);
        transition: transform 0.4s cubic-bezier(0.34,1.56,0.64,1), opacity 0.4s ease;
        opacity: 0;
        font-family: 'Tajawal', 'Outfit', Arial, sans-serif;
      }
      #vt-overlay.vt-show #vt-card {
        transform: translateY(0) scale(1);
        opacity: 1;
      }
      #vt-card .vt-icon {
        font-size: 3rem;
        margin-bottom: 12px;
        display: block;
        animation: vt-bounce 1.2s ease infinite alternate;
      }
      @keyframes vt-bounce {
        from { transform: translateY(0); }
        to   { transform: translateY(-8px); }
      }
      #vt-card h2 {
        color: #fff;
        font-size: 1.45rem;
        font-weight: 800;
        margin: 0 0 8px;
        text-shadow: 0 0 20px rgba(0,230,118,0.4);
      }
      #vt-card p {
        color: rgba(255,255,255,0.72);
        font-size: 0.95rem;
        line-height: 1.6;
        margin: 0 0 24px;
      }
      .vt-wa-btn {
        display: flex; align-items: center; justify-content: center; gap: 10px;
        width: 100%;
        padding: 14px 20px;
        border-radius: 12px;
        font-size: 1rem;
        font-weight: 700;
        border: none;
        cursor: pointer;
        text-decoration: none;
        margin-bottom: 10px;
        transition: transform 0.2s, box-shadow 0.2s, filter 0.2s;
        font-family: inherit;
      }
      .vt-wa-btn:hover {
        transform: translateY(-2px);
        filter: brightness(1.1);
      }
      .vt-wa-btn.ma {
        background: linear-gradient(90deg, #25d366, #128c7e);
        color: #fff;
        box-shadow: 0 4px 20px rgba(37,211,102,0.35);
      }
      .vt-wa-btn.es {
        background: linear-gradient(90deg, #c60b1e, #aa151b);
        color: #fff;
        box-shadow: 0 4px 20px rgba(198,11,30,0.35);
      }
      .vt-close-btn {
        margin-top: 6px;
        background: none;
        border: none;
        color: rgba(255,255,255,0.4);
        font-size: 0.85rem;
        cursor: pointer;
        padding: 6px 12px;
        border-radius: 8px;
        transition: color 0.2s;
        font-family: inherit;
      }
      .vt-close-btn:hover { color: rgba(255,255,255,0.8); }
      .vt-divider {
        border: none;
        border-top: 1px solid rgba(255,255,255,0.08);
        margin: 16px 0;
      }
      .vt-nums {
        color: rgba(255,255,255,0.45);
        font-size: 0.8rem;
        margin-bottom: 16px;
      }
      .vt-nums span { color: rgba(0,230,118,0.8); font-weight: 700; }
    `;
    document.head.appendChild(style);
  }

  function showModal(waMsg) {
    injectStyles();

    const overlay = document.createElement('div');
    overlay.id = 'vt-overlay';

    const params = new URLSearchParams(window.location.search);
    const refSource = params.get('ref') || params.get('utm_source') || params.get('from') || params.get('src') || params.get('via') || '';

    overlay.innerHTML = `
      <div id="vt-card">
        <span class="vt-icon">🎮</span>
        <h2>مرحباً بك في Gaming Hub MA!</h2>
        <p>تواصل معنا مباشرة عبر واتساب للحصول على أفضل الأسعار والعروض الحصرية.</p>
        <div class="vt-nums">
          أرقامنا: <span>🇲🇦 +212 693-889253</span> &nbsp;|&nbsp; <span>🇪🇸 +34 643 744 122</span>
        </div>
        <hr class="vt-divider">
        <a href="https://wa.me/${WA_MOROCCO}?text=${encodeURIComponent(waMsg)}" target="_blank" class="vt-wa-btn ma" id="vt-btn-ma">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
          🇲🇦 واتساب المغرب
        </a>
        <a href="https://wa.me/${WA_SPAIN}?text=${encodeURIComponent(waMsg)}" target="_blank" class="vt-wa-btn es" id="vt-btn-es">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
          🇪🇸 واتساب إسبانيا
        </a>
        <button class="vt-close-btn" id="vt-close">تصفح الموقع أولاً →</button>
      </div>
    `;

    document.body.appendChild(overlay);

    // تحريك الـ modal بعد فريم
    requestAnimationFrame(() => {
      requestAnimationFrame(() => overlay.classList.add('vt-show'));
    });

    // زر الإغلاق
    overlay.querySelector('#vt-close').addEventListener('click', () => {
      overlay.classList.remove('vt-show');
      setTimeout(() => overlay.remove(), 400);
    });

    // بعد ما يضغط على واتساب - نسجل في session
    overlay.querySelectorAll('.vt-wa-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        sessionStorage.setItem(SESSION_KEY, '1');
        setTimeout(() => {
          overlay.classList.remove('vt-show');
          setTimeout(() => overlay.remove(), 400);
        }, 500);
      });
    });
  }

  // ─── الدالة الرئيسية ───
  async function initTracker() {
    // ما يشتغلش أكثر من مرة في نفس الـ session
    if (sessionStorage.getItem(SESSION_KEY)) return;

    // نشوفو واش جاء عبر رابط خاص
    if (!hasSpecialRef()) return;

    // نسجل باش ما يعاودش
    sessionStorage.setItem(SESSION_KEY, '1');

    // نجيبو معلومات الزبون
    const info = await getVisitorInfo();

    const params = new URLSearchParams(window.location.search);
    const refSource = params.get('ref') || params.get('utm_source') || params.get('from') || params.get('src') || params.get('via') || 'رابط خاص';

    // نبنيو الرسالة
    const msg = buildMessage(info, refSource);

    // نظهرو الـ modal بعد 2 ثانية (باش يشوف الموقع شوية)
    setTimeout(() => showModal(msg), 2000);
  }

  // ─── نبداو بعد تحميل الصفحة ───
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTracker);
  } else {
    initTracker();
  }

})();
