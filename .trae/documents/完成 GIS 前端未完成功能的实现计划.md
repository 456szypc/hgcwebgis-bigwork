## 待完成模块概览
- 地图工具栏：补全 `zoom-out`、`draw-circle`、`draw-polygon` 按钮功能
- 绘图交互：统一管理交互状态，修复 `event.target` 使用不当导致的激活样式问题
- 坐标显示：在 `pointermove` 时显示实时经纬度（WGS84），并设定显示精度
- 查询定位：同步下拉选项与真实图层名（szyuse），细化建筑查询字段容错，优化加载与错误提示
- 初始视图：确保首次进入时根据 WMS 的发布范围自动定位（保持现有逻辑并增强容错）
- 代码健壮性：完善空值、防重复交互、清理状态等边界情况

## 具体实现方案
### 地图工具栏完善
- `zoom-out`：给按钮绑定事件，调用 `map.getView().animate({ zoom: view.getZoom() - 1 })`
- `draw-circle`：使用 `new ol.interaction.Draw({ type: 'Circle', source })`，与现有样式一致
- `draw-polygon`：使用 `type: 'Polygon'` 的绘制交互
- 清理逻辑：在开始新的绘制前移除旧的 `drawInteraction`，清除按钮激活状态；在“清除绘制”时同时移除交互并 `source.clear()`

### 绘图交互统一与样式修复
- 将 `addInteraction(type)` 改为 `addInteraction(type, clickedBtn)`，不依赖全局 `event`；在函数内为 `clickedBtn` 添加 `active` 样式，其他按钮移除
- 防御：若传入的 `type` 非法则直接返回并记录日志

### 坐标实时显示
- 在 `map.on('pointermove')` 中：
  - 将 `evt.coordinate` 投影转换为经纬度：`ol.proj.toLonLat(evt.coordinate)`
  - 控制显示精度（例如保留 6 位小数）并更新 `.coordinate-display` 文本
  - 容错：若坐标为空或异常，显示 `--`

### 查询定位增强
- 将查询下拉（UI）与后台实际图层名同步为 `poi / road / building`，但保留当前映射以兼容
- CQL 过滤：
  - `poi`、`road`：继续按 `name LIKE '%关键词%'`
  - `building`：支持 `building_name` 或 `name` 字段（已实现），同时在结果显示中优先显示匹配字段名
- 加载与错误处理：
  - 查询开始时显示“查询中…”，失败时显示明确错误文案
  - 防抖：对输入回车触发加 300ms 防抖，避免重复请求
- 结果高亮与定位：维持现有 `queryLayer`；点击列表项时调用 `view.fit(extent, options)` 并根据几何类型设置合理 `maxZoom`

### 初始视图与自动定位
- 保留现有 `GetCapabilities` 自动定位逻辑；在未找到坐标范围或请求失败时，回退到 `ol.proj.fromLonLat([126.682, 45.7840])`
- 允许通过配置轻松更换自动定位目标图层（如切换到 `szyuse:road`）

### 代码健壮性与边界处理
- 所有事件绑定前检查目标节点是否存在
- 网络失败时在控制台打印详细错误，同时在 UI 给出友好提示
- 统一将所有 WMS 请求参数包含 `FORMAT: 'image/png', TRANSPARENT: true, STYLES: ''`

## 文件与改动点
- `hit_gis/js/ol2.js`
  - 新增 `zoom-out`、`draw-circle`、`draw-polygon` 的事件绑定与交互管理
  - 修改 `addInteraction(type, clickedBtn)` 与按钮样式激活逻辑
  - 更新 `pointermove` 实时经纬度显示
  - 查询功能增加防抖与字段容错（保持现有映射）
  - 自动定位逻辑增强容错与可配置目标图层
- `hit_gis/hit_gis.html`
  - 同步查询下拉展示名称为实际图层名（如需）；保留当前结构不影响事件选择器

## 验证步骤
- 启动本地服务访问 `http://localhost:5500/hit_gis.html`
- 逐项验证：
  - 点“放大/缩小”按钮，视图应平滑变化
  - 点“画点/画折线/画圆/画多边形”，地图能进入对应绘制模式，按钮激活样式正确，清除绘制能移除要素与交互
  - 鼠标移动时，经纬度实时变化且精度正确
  - 查询 `poi/road/building`，能返回结果、列表可点击定位、查询失败有明确提示
  - 首次打开自动定位到底图范围，且可回退到默认中心

## 交付与时间线
- 第 1 步：工具栏与绘图交互完善（含样式修复）
- 第 2 步：坐标显示与查询增强（含防抖、容错）
- 第 3 步：自动定位容错与配置化
- 第 4 步：最终联调与验证（Network 检查、错误案例验证）

请确认以上计划，确认后我将开始实施并逐项交付。