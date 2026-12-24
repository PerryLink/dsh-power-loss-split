# dsh-power-loss-split

![dsh-power-loss-split tool card](docs/assets/dsh-power-loss-split-tool-card-2026-12-13.png)

**हिन्दी** | [中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [Português](README-pt.md)

DeepSeek Harness (DSH) के लिए DL/T 686-2018 और GB/T 8170-2008 आधारित पावर लाइन लॉस विभाजन जांच प्लगइन। यह ऊर्जा संरक्षण, राउंडिंग संगति, हानि दर सीमा और विभाजन असंतुलन की जांच करता है।

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,716** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-power-loss-split); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## यह क्या हल करता है

जब बिजली संचालन टीमें मुख्य लाइनों, फीडरों और उपभोक्ताओं के बीच लाइन लॉस का विभाजन करती हैं, तो राउंडिंग त्रुटियां या असामान्य दरें लेखा अंतर पैदा कर सकती हैं। `dsh-power-loss-split` संरचित फ़ाइलों को पुनरुत्पादनीय नियमों (`PL-001`–`PL-005`) से जांचता है और `error`, `warn` या `info` स्तर के परिणाम देता है।

## इंस्टॉलेशन

```bash
dsh plugin --profile <name> add dsh-power-loss-split
```

## त्वरित शुरुआत

![dsh-power-loss-split quickstart](docs/assets/quickstart.png)

अंतर्निहित नमूना चलाएं:

```bash
node samples/quickstart/run.mjs
```

`samples/quickstart/input/PL-001-unsafe.json` इनपुट पर यह कमांड `2 issue(s) — error 0, warn 2, info 0` और `skipped: 3` लौटाता है।

## यह कैसे काम करता है

![dsh-power-loss-split flow](docs/assets/dsh-power-loss-split-flow-v5-light.svg)

`power_loss_split` टूल `file` या `material` के साथ वैकल्पिक `rulesFile` और `only` पैरामीटर स्वीकार करता है। यह गणना नियमों का मूल्यांकन करके समस्या, संबंधित नियम, प्रभावित फ़ील्ड और सुधार सुझाव के साथ JSON रिपोर्ट देता है।

## अंतर्निहित नियम

| नियम | विवरण | मुख्य पैरामीटर |
| --- | --- | --- |
| `PL-001` | ऊर्जा संरक्षण और विभाजन संतुलन | `toleranceKwh: 0`, `tolerancePoints: 0.01` |
| `PL-002` | GB/T 8170-2008 के अनुसार राउंडिंग संगति | `tolerancePoints: 0.01` |
| `PL-003` | हानि दर सीमा की जांच | `[minRate, maxRate]` |
| `PL-004` | विभाजन फ़ील्ड और संख्यात्मक मानों की पूर्णता | गैर-ऋणात्मक मान और संगति |
| `PL-005` | विभाजन असंतुलन नियंत्रण | `maxUnbalancePercent` |

## टूल संदर्भ

| टूल | पैरामीटर | कार्य |
| --- | --- | --- |
| `power_loss_split` | `file` / `material`, `rulesFile`, `only` | कॉन्फ़िगर किए गए नियमों के अनुसार लाइन लॉस विभाजन रिकॉर्ड की जांच करता है |

## कॉन्फ़िगरेशन

| कुंजी | डिफ़ॉल्ट | विवरण |
| --- | --- | --- |
| `rulesFile` | — | कस्टम नियम फ़ाइल का पथ जो डिफ़ॉल्ट नियमों को बढ़ाता या बदलता है |
| `disabledRules` | `[]` | अक्षम किए गए नियम IDs की सूची |
| `onlyRules` | `[]` | केवल निर्दिष्ट नियम IDs चलाता है |
| `skipNotes` | `false` | सूचनात्मक नोट्स (`info`) आउटपुट से छोड़ता है |
| `timeoutMs` | `120000` | मिलीसेकंड में अधिकतम निष्पादन समय |

## ज्ञात सीमाएं

- DL/T 686-2018 और GB/T 8170-2008 केवल तकनीकी संदर्भ के लिए हैं; पूर्ण आधिकारिक मानक पाठ पैकेज में शामिल नहीं है।
- परिणाम कानूनी समीक्षा या उपयोगिता कंपनी के आधिकारिक मीटरिंग मिलान का स्थान नहीं लेते।
- त्वरित उदाहरण में वैकल्पिक फ़ील्ड न होने पर कुछ नियम छोड़ दिए जाते हैं (`skipped: 3`)।

## संगतता

- DeepSeek Harness (DSH): `>=0.4.0-alpha.1 <0.5.0-0`
- Node.js: `>=24.9.0 <25`
- पैकेज मैनेजर: `pnpm@11.7.0`

## अक्सर पूछे जाने वाले प्रश्न

**कुछ नियम `skipped` में क्यों दिखते हैं?**  
जब इनपुट JSON में किसी वैकल्पिक नियम के लिए आवश्यक फ़ील्ड नहीं होते, तो इंजन विफल होने के बजाय उसे `skipped` में दर्ज करके छोड़ देता है।

**क्या मैं सहिष्णुता सीमाएं बदल सकता हूँ?**  
हाँ। अपने स्वयं के `toleranceKwh`, `tolerancePoints`, `[minRate, maxRate]` या `maxUnbalancePercent` मान सेट करने के लिए `rulesFile` का उपयोग करें।

## पारिस्थितिकी तंत्र

`dsh-power-ticket-check` और `dsh-forecast-penalty` से संबंधित। `docs/family.md` में 99 प्लगइनों की सूची देखें।

## लाइसेंस

Apache-2.0
