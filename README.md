# بطاقة حالة الخادم

مكوّن React يفحص حالة خادم مشروع فضفضة وقاعدة بياناته، ويعرض النتيجة في بطاقة ثابتة على الشاشة. يعتمد على واجهة فضفضة البرمجية، ويدعم العربية والإنجليزية، ويعرض زمن الاستجابة وسجل آخر الطلبات وتفاصيل استجابة الفحص.

عنوان واجهة API المستخدمة في المشروع هو `https://fathfatha-api.runasp.net/api`، ومسار فحص الحالة هو `/status` (أي `GET https://fathfatha-api.runasp.net/api/status`).

## الملفات

- `StatusCard.jsx`: المكوّن وواجهة البطاقة، بما فيها تبديل اللغة والتحديث والطي ونسخ الاستجابة بصيغة JSON.
- `StatusCard.module.css`: تنسيقات البطاقة وحالاتها وألوانها ودعم الوضع الداكن وتقليل الحركة.
- `useServerStatus.js`: جلب حالة الخادم، التعامل مع المهلة والأخطاء، وقياس الطلبات والاحتفاظ بآخر 10 نتائج.
- `translations.js`: النصوص العربية والإنجليزية المستخدمة في البطاقة.
- `v1.json`: مرجع OpenAPI للـ API، ويتضمن تعريف استجابة مسار الحالة `GET /api/status`. لا يستورده المكوّن وقت التشغيل.

## الاستخدام

```jsx
import StatusCard from "./components/ServerStatus/StatusCard";

function App() {
  return <StatusCard />;
}
```

في تخطيط المشروع، يُمرّر مسار الحالة صراحةً:

```jsx
<StatusCard url="/status" />
```

ويمكن تحديد مسار مختلف عبر الخاصية `url`. عند عدم تمريرها، تكون القيمة الافتراضية `"/api/status"`.

| الخاصية | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| `url` | `string` | `"/api/status"` | المسار الملحق بعنوان API الأساسي لإجراء الفحص. |

يُركّب العنوان النهائي من `import.meta.env.VITE_API_URL` و`url`. ليعمل الإعداد الحالي، اضبط `VITE_API_URL=https://fathfatha-api.runasp.net/api` في بيئة Vite؛ مع `url="/status"` يصبح عنوان الطلب `https://fathfatha-api.runasp.net/api/status`.

## استجابة API المتوقعة

يقرأ الـ hook استجابة JSON تحتوي على كائن `database`. يستخدم المكوّن الحقول التالية:

```json
{
  "status": "online",
  "version": "1.0.0",
  "environment": "Production",
  "database": {
    "connected": true,
    "status": "connected",
    "messageAr": "الاتصال بقاعدة البيانات سليم.",
    "messageEn": "Database connection is healthy."
  },
  "serverTimeUtc": "2026-12-09T03:48:59.7579966Z",
  "noteAr": "ملاحظة باللغة العربية.",
  "noteEn": "A note in English."
}
```

تعرض البطاقة حالة الخدمة وبيانات قاعدة البيانات ووقت الخادم والملاحظات. إذا تعذر الاتصال، أو انتهت المهلة، أو كان الجهاز غير متصل، تعرض رسالة مناسبة. يجب أن تتضمن الاستجابة `database`؛ وإلا تُعامل كاستجابة غير صالحة.

## السلوك

- يُجرى الفحص عند تركيب المكوّن، ويمكن إعادة الفحص يدويًا من زر التحديث. لا يوجد تحديث دوري تلقائي.
- مهلة الطلب 30 ثانية، ويُلغي الفحص الجديد الطلب السابق.
- سجل زمن الاستجابة يعرض آخر 10 طلبات، مع إحصاءات الطلبات الناجحة.
- اللغة الافتراضية عربية، ويُحفظ الاختيار في `localStorage` تحت المفتاح `statusLang`.
- يتطلب زر نسخ JSON دعم `navigator.clipboard` من المتصفح.

---

# Server Status Card

A React component that checks the Fathfatha project's server and database health and displays the result in a fixed on-screen card. It uses the Fathfatha API, supports Arabic and English, and shows request duration, recent request history, and status response details.

The API base URL used by the project is `https://fathfatha-api.runasp.net/api`; the status endpoint is `/status` (`GET https://fathfatha-api.runasp.net/api/status`).

## Files

- `StatusCard.jsx`: The card UI, including language switching, manual refresh, collapse/expand, and copying the response as JSON.
- `StatusCard.module.css`: Card styling, status tones, dark-mode support, and reduced-motion behavior.
- `useServerStatus.js`: Fetches server status, handles timeouts and errors, measures request duration, and keeps the latest 10 results.
- `translations.js`: Arabic and English UI strings.
- `v1.json`: OpenAPI reference, including the `GET /api/status` response schema. The component does not import it at runtime.

## Usage

```jsx
import StatusCard from "./components/ServerStatus/StatusCard";

function App() {
  return <StatusCard />;
}
```

The project layout passes the status path explicitly:

```jsx
<StatusCard url="/status" />
```

You can pass a different endpoint using the `url` prop. If omitted, it defaults to `"/api/status"`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `url` | `string` | `"/api/status"` | Path appended to the API base URL for the status request. |

The final URL is formed from `import.meta.env.VITE_API_URL` and `url`. Set `VITE_API_URL=https://fathfatha-api.runasp.net/api` in the Vite environment; with `url="/status"`, the request URL is `https://fathfatha-api.runasp.net/api/status`.

## Expected API Response

The hook reads a JSON response containing a `database` object. The component uses fields such as:

```json
{
  "status": "online",
  "version": "1.0.0",
  "environment": "Production",
  "database": {
    "connected": true,
    "status": "connected",
    "messageAr": "الاتصال بقاعدة البيانات سليم.",
    "messageEn": "Database connection is healthy."
  },
  "serverTimeUtc": "2026-12-09T03:48:59.7579966Z",
  "noteAr": "ملاحظة باللغة العربية.",
  "noteEn": "A note in English."
}
```

The card displays service and database status, server time, and notes. It shows an appropriate message if the request fails, times out, or the device is offline. The response must contain `database`; otherwise, it is treated as invalid.

## Behavior

- A status check runs when the component mounts. Users can trigger another check with the refresh button; there is no automatic polling.
- Requests time out after 30 seconds. A new check aborts the previous request.
- The duration history keeps the latest 10 requests and shows statistics for successful requests.
- Arabic is the default language. The selected language is stored in `localStorage` under the `statusLang` key.
- Copying JSON requires browser support for `navigator.clipboard`.
