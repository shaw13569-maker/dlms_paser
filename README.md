# DLMS Parser

DLMS/COSEM 协议解析工具，用于智能电表和能源管理系统的协议分析与调试。

## 功能特性

- **DLMS 数据类型解析** — 支持所有标准数据类型（boolean、integer、unsigned、octet-string、float、date-time、array、structure 等）
- **OBIS 代码解析** — OBIS 代码解析、查询和描述（内置常用电力/燃气 OBIS 定义）
- **APDU 解析** — 支持 AARQ、AARE、GET、SET、ACTION 请求/响应、EXCEPTION 等 APDU 类型
- **HDLC 帧解析** — HDLC 帧提取、解析、CRC 校验（支持 I/RR/RNR/SNRM/DISC/UA/DM 帧类型）
- **CLI 命令行工具** — 提供便捷的命令行接口
- **TypeScript 编写** — 完整的类型定义，可作为库集成到其他项目

## 安装

```bash
npm install
npm run build
```

## 命令行使用

### 解析 DLMS 数据

```bash
# 解析一个 unsigned 值 (0x11 = unsigned tag, 0x2a = 42)
npx dlms-parser parse "11 2a"

# 解析一个 octet-string
npx dlms-parser parse "09 03 41 42 43"

# 解析一个 structure
npx dlms-parser parse "02 02 11 2a 0a 02 48 69"
```

### 解析 APDU

```bash
# 解析 GET.request
npx dlms-parser apdu "c0 01 40 00 01 00 00 2a 00 00 ff 02"

# 解析 GET.response
npx dlms-parser apdu "c4 01 40 00 11 2a"
```

### 解析 HDLC 帧

```bash
npx dlms-parser hdlc "7e a0 07 03 03 93 xx xx 7e"
```

### 查询 OBIS 代码

```bash
# 查询单个 OBIS 代码
npx dlms-parser obis "1.0.1.8.0.255"

# 按关键词搜索 OBIS 代码
npx dlms-parser obis-search "voltage"
npx dlms-parser obis-search "energy"
```

### Hex Dump

```bash
npx dlms-parser hexdump "48656c6c6f20576f726c6421"
```

### 解析二进制文件

```bash
npx dlms-parser file capture.bin --type hdlc
npx dlms-parser file data.bin --type apdu
npx dlms-parser file value.bin --type data
```

## 作为库使用

```typescript
import {
  DataParser,
  ObisParser,
  ApduParser,
  HdlcParser,
  hexToBuffer,
} from 'dlms-parser';

// 解析 DLMS 数据
const dataParser = new DataParser();
const value = dataParser.parseBuffer(hexToBuffer('11 2a'));
console.log(value); // { type: 0x11, typeName: 'unsigned', value: 42, ... }

// 查询 OBIS 代码
const obisParser = new ObisParser();
console.log(obisParser.format('1.0.1.8.0.255'));
// => "1.0.1.8.0.255 [Electricity] Active energy import (+A) total"

// 解析 APDU
const apduParser = new ApduParser();
const apdu = apduParser.parse(hexToBuffer('c0 01 40 00 01 00 00 2a 00 00 ff 02'));
console.log(apdu.tagName); // "GET.request"

// 解析 HDLC 帧
const hdlcParser = new HdlcParser();
const frames = hdlcParser.extractFrames(rawBuffer);
for (const frame of frames) {
  const parsed = hdlcParser.parse(frame);
  console.log(hdlcParser.formatFrame(parsed));
}
```

## 支持的 DLMS 数据类型

| 类型 | Tag | 描述 |
|------|-----|------|
| null-data | 0x00 | 空值 |
| boolean | 0x03 | 布尔值 |
| bit-string | 0x04 | 位串 |
| double-long | 0x05 | 32位有符号整数 |
| double-long-unsigned | 0x06 | 32位无符号整数 |
| octet-string | 0x09 | 字节串 |
| visible-string | 0x0A | ASCII字符串 |
| utf8-string | 0x0C | UTF-8字符串 |
| integer | 0x0F | 8位有符号整数 |
| long | 0x10 | 16位有符号整数 |
| unsigned | 0x11 | 8位无符号整数 |
| long-unsigned | 0x12 | 16位无符号整数 |
| long64 | 0x14 | 64位有符号整数 |
| long64-unsigned | 0x15 | 64位无符号整数 |
| enum | 0x16 | 枚举值 |
| float32 | 0x17 | 32位浮点数 |
| float64 | 0x18 | 64位浮点数 |
| date-time | 0x19 | 日期时间 |
| date | 0x1A | 日期 |
| time | 0x1B | 时间 |
| array | 0x01 | 数组 |
| structure | 0x02 | 结构体 |

## 支持的 APDU 类型

- AARQ (Association Request)
- AARE (Association Response)
- RLRQ / RLRE (Release Request / Response)
- GET.request / GET.response (Normal / Next / WithList)
- SET.request / SET.response
- ACTION.request / ACTION.response
- glo-* (Global Cipher variants)
- EXCEPTION.response

## 开发

```bash
# 安装依赖
npm install

# 运行测试
npm test

# 类型检查
npm run typecheck

# 代码检查
npm run lint

# 构建
npm run build
```

## 协议参考

- IEC 62056-5-3 (DLMS/COSEM Application Layer — Green Book)
- IEC 62056-4-6 (HDLC-based Communication Profile)
- IEC 62056-6-1 (OBIS Object Identification System)
- IEC 62056-6-2 (COSEM Interface Classes — Blue Book)

## 许可证

MIT
