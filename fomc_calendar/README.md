# iOS FOMC 日历订阅

已生成日历文件：

- `fomc-calendar.ics`
- `fed-important-calendar.ics`

内容来自美联储官方 FOMC 日历，包含：

- 2026 年全部 FOMC 会议
- 2027 年暂定 FOMC 会议
- 2028 年 1 月 25-26 日暂定会议
- 标题中带 `(SEP)` 的会议表示包含 Summary of Economic Projections
- 每个会议自带提前 1 天提醒

增强版 `fed-important-calendar.ics` 额外包含：

- FOMC 利率决议 / 声明，默认标为美东时间 2:00 p.m.
- Fed 主席新闻发布会，默认标为美东时间 2:30 p.m.
- FOMC 会议纪要，按官方“三周后发布”的规则标为美东时间 2:00 p.m.
- FOMC blackout period
- SEP 经济预测会议标记

官方来源：

- https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm

## 在 iPhone 上使用

如果只是导入一次：

1. 把 `fomc-calendar.ics` 发到 iPhone，例如 AirDrop、邮件或 iCloud Drive。
2. 在 iPhone 上点开文件。
3. 选择添加到日历。

如果要做成真正的“订阅”：

1. 把 `fomc-calendar.ics` 上传到一个固定的 HTTPS 地址。
2. 在 iPhone 上打开“设置”。
3. 进入“日历” -> “账户” -> “添加账户” -> “其他”。
4. 选择“添加已订阅的日历”。
5. 填入日历地址。通常可把 `https://.../fomc-calendar.ics` 改成 `webcal://.../fomc-calendar.ics`。

注意：iOS 的“订阅日历”需要一个手机可以访问的网络地址。本地文件可以导入，但不会自动更新。

## 是否需要每年维护

需要维护，但可以低频维护。

FOMC 会议日期不是每年固定的法定日期。美联储通常提前公布未来一到两年的暂定会议安排；未来日期会在后续会议中逐步确认。会议纪要发布时间通常可按“政策决定后三周”推算，但仍应以美联储官网为准。

建议每年检查 1-2 次：

- 美联储发布下一年度 FOMC 暂定会议表时更新一次
- 年中或年底再核对一次 SEP、会议纪要、blackout period 和临时调整
