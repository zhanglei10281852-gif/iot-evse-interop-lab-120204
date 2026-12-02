# 车桩互操作试验的分歧观测与发布适配

车辆台架和充电设备版本、线模配置及双端试验报文资料。 设备、标识和数值均为本地联调用的合成资料。

## 环境与联调

需要 Node.js 22.23.4 至 24.x 及自带的 npm，仅使用 Node.js 标准库。运行 `npm ci --offline --ignore-scripts --no-audit --no-fund` 准备环境，运行 `npm test` 核对资料的关联、时序和本机设备传输。

`tools/device-link.mjs` 提供一个可独立启动和退出的设备连接。它接受一个本机监听端口作为唯一参数，从标准输入发送 UTF-8 数据，接收到的数据写到标准输出。联调帧每行一个 JSON 对象，设备 ID、时间或代次由各类观测记录带入。同一设备换次连接后可用新的进程送报文。设备连接只面向回环地址。

## 资料

`fixtures/lab.json`、`fixtures/handover.json`、`fixtures/protocol-suite.json`。

台架字段 models 代表能凭台架标定模拟的车型。wire 是物理线模，traceSides 的 both 指可以做双端抓取，其他值指单端。原始 deviceLog 的 session 由单侧设备给出，可以在不同试验轮复用，t 是设备相对毫秒。offer、accepted 与 ramp 分别是拟用电流、桩接受的协商参数和桩实际记录的输出。requests 由部署方提供，wires 是拟安装需要核验的接法。 observationWindows 的时间为班次相对秒，和帧内毫秒时钟属于不同用途。firmChanges 记录固件提供方确认的行为变更范围。 trialTypes 的 dwellSeconds 是稳定观测需要占用台架的时长，换线时间另外计算。 supply 是模拟台架使用的隔离供电输出编号，同编号在同一时刻仅承载一轮试验。

protocol-suite.json 的 rules 属合成实验合同。deviceTimeMs 是报出事件进程的时钟，observeAtMs 是试验台记录的接收时刻。certificateScope 是先前签发的适用范围；calibrationNote 记录事实范围，不含业务裁决。 certificateScope 的 witnessT 是本证据使用的台架时间区间，按现场相对秒计。
