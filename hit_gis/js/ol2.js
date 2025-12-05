// ol2.js
let querySource = null;
let queryLayer = null;
function loadMap(){
// 创建地图
        var hljit_campus;
        var hljit;
        var hljit_poi;
        var hljit_road;
        var hljit_building;
        const sldPoi = `<?xml version="1.0" encoding="UTF-8"?>
<StyledLayerDescriptor version="1.0.0">
  <NamedLayer>
    <Name>szyuse:poi</Name>
    <UserStyle>
      <FeatureTypeStyle>
        <Rule>
          <PointSymbolizer>
            <Graphic>
              <Mark>
                <WellKnownName>circle</WellKnownName>
                <Fill>
                  <CssParameter name="fill">#ff3300</CssParameter>
                </Fill>
                <Stroke>
                  <CssParameter name="stroke">#ffffff</CssParameter>
                  <CssParameter name="stroke-width">1</CssParameter>
                </Stroke>
              </Mark>
              <Size>14</Size>
            </Graphic>
          </PointSymbolizer>
        </Rule>
      </FeatureTypeStyle>
    </UserStyle>
  </NamedLayer>
</StyledLayerDescriptor>`;
        const sldRoad = `<?xml version="1.0" encoding="UTF-8"?>
<StyledLayerDescriptor version="1.0.0">
  <NamedLayer>
    <Name>szyuse:road</Name>
    <UserStyle>
      <FeatureTypeStyle>
        <Rule>
          <LineSymbolizer>
            <Stroke>
              <CssParameter name="stroke">#0066ff</CssParameter>
              <CssParameter name="stroke-width">3</CssParameter>
            </Stroke>
          </LineSymbolizer>
        </Rule>
      </FeatureTypeStyle>
    </UserStyle>
  </NamedLayer>
</StyledLayerDescriptor>`;
        const sldBuilding = `<?xml version="1.0" encoding="UTF-8"?>
<StyledLayerDescriptor version="1.0.0">
  <NamedLayer>
    <Name>szyuse:building</Name>
    <UserStyle>
      <FeatureTypeStyle>
        <Rule>
          <PolygonSymbolizer>
            <Fill>
              <CssParameter name="fill">#ffd700</CssParameter>
              <CssParameter name="fill-opacity">0.5</CssParameter>
            </Fill>
            <Stroke>
              <CssParameter name="stroke">#333333</CssParameter>
              <CssParameter name="stroke-width">1.5</CssParameter>
            </Stroke>
          </PolygonSymbolizer>
        </Rule>
      </FeatureTypeStyle>
    </UserStyle>
  </NamedLayer>
</StyledLayerDescriptor>`;
        const map = new ol.Map({
            target: 'map',
            layers: [
                // 第一个WMS图层 - hljit_campus
                hljit_campus=new ol.layer.Tile({
                        source: new ol.source.TileWMS({
                            url: '/geoserver/szyuse/wms',
                            params: { 'LAYERS': 'szyuse:hgc', 'STYLES': '', 'FORMAT': 'image/png', 'TRANSPARENT': true },
                            serverType: 'geoserver',
                            tiled: false,
                            crossOrigin: 'anonymous'
                        }),
                        opacity: 1,
                        visible: true
                    }),
                hljit=new ol.layer.Tile({
                        source: new ol.source.TileWMS({
                            url: '/geoserver/szyuse/wms',
                            params: { 'LAYERS': 'szyuse:hgc', 'STYLES': '', 'FORMAT': 'image/png', 'TRANSPARENT': true },
                            serverType: 'geoserver',
                            tiled: false,
                            crossOrigin: 'anonymous'
                        }),
                        opacity: 0.8,
                        visible: true
                    }),
                hljit_poi=new ol.layer.Tile({
                        source: new ol.source.TileWMS({
                            url: '/geoserver/szyuse/wms',
                            params: { 'LAYERS': 'szyuse:poi', 'STYLES': '', 'FORMAT': 'image/png', 'TRANSPARENT': true, 'SLD_BODY': sldPoi },
                            serverType: 'geoserver',
                            tiled: false,
                            crossOrigin: 'anonymous'
                        }),
                        opacity: 0.9,
                        visible: true
                    }),
                hljit_road=new ol.layer.Tile({
                        source: new ol.source.TileWMS({
                            url: '/geoserver/szyuse/wms',
                            params: { 'LAYERS': 'szyuse:road', 'STYLES': '', 'FORMAT': 'image/png', 'TRANSPARENT': true, 'SLD_BODY': sldRoad },
                            serverType: 'geoserver',
                            tiled: false,
                            crossOrigin: 'anonymous'
                        }),
                        opacity: 0.9,
                        visible: true
                    }),
                hljit_building=new ol.layer.Tile({
                        source: new ol.source.TileWMS({
                            url: '/geoserver/szyuse/wms',
                            params: { 'LAYERS': 'szyuse:building', 'STYLES': '', 'FORMAT': 'image/png', 'TRANSPARENT': true, 'SLD_BODY': sldBuilding },
                            serverType: 'geoserver',
                            tiled: false,
                            crossOrigin: 'anonymous'
                        }),
                        opacity: 0.9,
                        visible: false
                    })
                
            ],
            view: new ol.View({
                // 设置初始中心点 
                center: ol.proj.fromLonLat([126.682, 45.7840]),
                zoom: 16
            })
        });
        hljit_building.setVisible(false);
        
        // 添加地图控件
        map.addControl(new ol.control.Zoom());
        map.addControl(new ol.control.Rotate());
        map.addControl(new ol.control.ScaleLine());
        
        // 坐标显示
        const coordinateDisplay = document.querySelector('.coordinate-display');
        
        // 鼠标移动时更新坐标显示
        map.on('pointermove', function(evt) {
            try {
                const lonlat = ol.proj.toLonLat(evt.coordinate);
                const lon = lonlat[0];
                const lat = lonlat[1];
                if (isFinite(lon) && isFinite(lat)) {
                    coordinateDisplay.textContent = `坐标: 经度: ${lon.toFixed(6)}, 纬度: ${lat.toFixed(6)}`;
                }
            } catch (e) {
                coordinateDisplay.textContent = `坐标: 经度: --, 纬度: --`;
            }
        });
        
        const layerItems = document.querySelectorAll('.layer-item');
        const layerMap = {
            'hljit_campus': hljit_campus,
            'hljit': hljit,
            'hljit_poi': hljit_poi,
            'hljit_road': hljit_road,
            'hljit_building': hljit_building
        };
        Object.keys(layerMap).forEach(function(k){
            var l = layerMap[k];
            l.__defaultOpacity = typeof l.getOpacity === 'function' ? l.getOpacity() : 1;
        });
        const desiredOrder = ['hljit_campus','hljit','hljit_road','hljit_building','hljit_poi'];
        function applyLayerOrder(){
            for(var i=0;i<desiredOrder.length;i++){
                var id = desiredOrder[i];
                var l = layerMap[id];
                if(l){ l.setZIndex(i); }
            }
        }
        function animateOpacity(layer, from, to, duration, done){
            var start = Date.now();
            var raf;
            function step(){
                var t = Math.min(1, (Date.now()-start)/duration);
                var v = from + (to-from)*t;
                layer.setOpacity(v);
                if(t < 1){ raf = requestAnimationFrame(step); } else { if(done) done(); }
            }
            step();
        }
        function setLayerVisibility(id, visible){
            var l = layerMap[id];
            if(!l) return;
            var target = l.__defaultOpacity || 1;
            if(visible){
                l.setOpacity(0);
                l.setVisible(true);
                animateOpacity(l, 0, target, 300);
            } else {
                l.setVisible(false);
                l.setOpacity(target);
            }
        }
        applyLayerOrder();
        window.__layerMap = layerMap;
        window.__applyLayerOrder = applyLayerOrder;
        window.__setLayerVisibility = setLayerVisibility;
        
        layerItems.forEach(function(item){
            var checkbox = item.querySelector('.layer-checkbox');
            var layerId = item.getAttribute('data-layer');
            if(!checkbox||!layerId) return;
            checkbox.addEventListener('change', function(){
                setLayerVisibility(layerId, this.checked);
                if (this.checked) { item.classList.add('active'); } else { item.classList.remove('active'); }
            });
            item.addEventListener('click', function(e){
                if (e.target !== checkbox) {
                    checkbox.checked = !checkbox.checked;
                    checkbox.dispatchEvent(new Event('change'));
                }
            });
            setLayerVisibility(layerId, checkbox.checked);
            if (checkbox.checked) { item.classList.add('active'); } else { item.classList.remove('active'); }
        });
        
        // 绘图相关变量
        let drawInteraction = null;
        const source = new ol.source.Vector();
        const vectorLayer = new ol.layer.Vector({
            source: source,
            style: new ol.style.Style({
                fill: new ol.style.Fill({
                    color: 'rgba(255, 255, 0, 0.2)'
                }),
                stroke: new ol.style.Stroke({
                    color: '#ff0000',
                    width: 2
                }),
                image: new ol.style.Circle({
                    radius: 7,
                    fill: new ol.style.Fill({
                        color: '#ff0000'
                    })
                })
            })
        });
        
        map.addLayer(vectorLayer);
        function setScaleDenominator(denom){
            var dpi = 96;
            var inchesPerMeter = 39.37;
            var resolution = denom / (dpi * inchesPerMeter);
            map.getView().setResolution(resolution);
        }
        
        // 导航工具按钮事件处理
        var zoomInBtn = document.getElementById('zoom-in');
        if (zoomInBtn) {
            zoomInBtn.addEventListener('click', function() {
                const view = map.getView();
                view.animate({ zoom: view.getZoom() + 1, duration: 500 });
            });
        }
        var zoomOutBtn = document.getElementById('zoom-out');
        if (zoomOutBtn) {
            zoomOutBtn.addEventListener('click', function() {
                const view = map.getView();
                view.animate({ zoom: view.getZoom() - 1, duration: 500 });
            });
        }
        
        // 绘图功能
        function addInteraction(type, clickedBtn) {
            // 移除现有的绘图交互
            if (drawInteraction) {
                map.removeInteraction(drawInteraction);
            }
            
            // 添加新的绘图交互
            drawInteraction = new ol.interaction.Draw({
                source: source,
                type: type
            });
            
            map.addInteraction(drawInteraction);
            
            // 激活按钮样式
            const buttons = document.querySelectorAll('.tool-btn');
            buttons.forEach(btn => btn.classList.remove('active'));
            if (clickedBtn) { clickedBtn.classList.add('active'); }
        }
        
        var drawPointBtn = document.getElementById('draw-point');
        if (drawPointBtn) {
            drawPointBtn.addEventListener('click', function() {
                addInteraction('Point', this);
            });
        }
        
    
        
        var drawLineBtn = document.getElementById('draw-line');
        if (drawLineBtn) {
            drawLineBtn.addEventListener('click', function() {
                addInteraction('LineString', this);
            });
        }

        var drawCircleBtn = document.getElementById('draw-circle');
        if (drawCircleBtn) {
            drawCircleBtn.addEventListener('click', function() {
                addInteraction('Circle', this);
            });
        }

        var drawPolygonBtn = document.getElementById('draw-polygon');
        if (drawPolygonBtn) {
            drawPolygonBtn.addEventListener('click', function() {
                addInteraction('Polygon', this);
            });
        }
        
        var clearBtn = document.getElementById('clear-drawings');
        if (clearBtn) {
            clearBtn.addEventListener('click', function() {
                source.clear();
                if (drawInteraction) {
                    map.removeInteraction(drawInteraction);
                    drawInteraction = null;
                }
                const buttons = document.querySelectorAll('.tool-btn');
                buttons.forEach(btn => btn.classList.remove('active'));
            });
        }

    

   // 初始化查询图层
    querySource = new ol.source.Vector();
        var styleCache = {};
        queryLayer = new ol.layer.Vector({
            source: querySource,
            style: function(feature){
                var geomType = feature.getGeometry().getType();
                var zoom = Math.round(map.getView().getZoom());
                var key = geomType + '_' + zoom;
                var cached = styleCache[key];
                if (cached) return cached;
                var baseRadius = 8;
                var radius = Math.max(baseRadius, Math.min(16, Math.round(baseRadius + (zoom - 12))));
                var strokeWidth = Math.max(2, Math.min(5, Math.round(2 + (zoom - 12)/2)));
                var s;
                if (geomType === 'Point') {
                    s = new ol.style.Style({ image: new ol.style.Circle({ radius: radius, fill: new ol.style.Fill({ color: '#ff0000' }), stroke: new ol.style.Stroke({ color: '#ffffff', width: 1 }) }) });
                } else if (geomType === 'LineString' || geomType === 'MultiLineString') {
                    s = new ol.style.Style({ stroke: new ol.style.Stroke({ color: '#ff0000', width: strokeWidth }) });
                } else {
                    s = new ol.style.Style({ stroke: new ol.style.Stroke({ color: '#ff0000', width: strokeWidth }), fill: new ol.style.Fill({ color: 'rgba(255,0,0,0.15)' }) });
                }
                styleCache[key] = s;
                return s;
            }
        });
    map.addLayer(queryLayer);

    // 查询定位功能
    const searchPanel = document.querySelector('.search-panel');
    const searchLayerSelect = document.getElementById('search-layer');
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const searchResults = document.getElementById('search-results');
    const exactMatch = document.getElementById('exact-match');
    const wfsLayerMap = { hljit_poi: 'poi', hljit_road: 'road', hljit_building: 'building', poi: 'poi', road: 'road', building: 'building' };
    const uiToLayerId = { poi: 'hljit_poi', road: 'hljit_road', building: 'hljit_building' };

    // 显示/隐藏查询面板
    document.getElementById('query-location').addEventListener('click', function() {
        if (searchPanel.style.display === 'block') {
            searchPanel.style.display = 'none';
            this.classList.remove('active');
        } else {
            searchPanel.style.display = 'block';
            this.classList.add('active');
            searchInput.focus();
        }
    });

    // 防抖函数
    function debounce(fn, delay) {
        var timer = null;
        return function() {
            var ctx = this, args = arguments;
            clearTimeout(timer);
            timer = setTimeout(function(){ fn.apply(ctx, args); }, delay);
        };
    }
    const runSearch = debounce(performSearch, 300);
    // 执行查询
    searchBtn.addEventListener('click', runSearch);
    
    // 按回车键执行查询
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            runSearch();
        }
    });

    function performSearch() {
        const selectedLayer = searchLayerSelect.value;
        const keyword = searchInput.value.trim();
        
        if (!keyword) {
            alert('请输入查询关键词');
            return;
        }

        // 构建WFS查询URL
        const wfsUrl = '/geoserver/szyuse/ows';
        const layerName = 'szyuse:' + (wfsLayerMap[selectedLayer] || selectedLayer);
        
        // 根据图层类型构建不同的查询条件，分别为兴趣点hljit_poi,道路 hljit_road, 建筑物 hljit_building
        let cqlFilter = '';
        function esc(s){ return s.replace(/'/g, "''"); }
        var exact = !!(exactMatch && exactMatch.checked);
        var key = esc(keyword);
        var sel = selectedLayer;
        if (sel === 'hljit_poi' || sel === 'poi') {
            cqlFilter = exact ? ("name='"+key+"'") : ("name LIKE '%"+key+"%'");
        } else if (sel === 'hljit_road' || sel === 'road') {
            cqlFilter = exact ? ("name='"+key+"'") : ("name LIKE '%"+key+"%'");
        } else if (sel === 'hljit_building' || sel === 'building') {
            cqlFilter = exact ? ("building_name='"+key+"' OR name='"+key+"'") : ("building_name LIKE '%"+key+"%' OR name LIKE '%"+key+"%'");
        }

        const requestUrl = wfsUrl + '?service=WFS&version=1.1.0&request=GetFeature' +
            '&typeName=' + layerName +
            '&outputFormat=application/json' +
            '&CQL_FILTER=' + encodeURIComponent(cqlFilter);
        
        // console.log(requestUrl);

        // 清除之前的查询结果
        querySource.clear();
        searchResults.innerHTML = '';

        // 显示加载状态
        searchResults.innerHTML = '<div class="search-result-item">查询中...</div>';

        // 发送WFS请求
        fetch(requestUrl)
            .then(response => {
                if (!response.ok) {
                    throw new Error('网络响应不正常');
                }
                return response.json();
            })
            .then(data => {
                if (data.features && data.features.length > 0) {
                    const features = new ol.format.GeoJSON().readFeatures(data, {
                        featureProjection: 'EPSG:3857'
                    });
                    
                    // 添加到查询图层
                    querySource.addFeatures(features);
                    var lid = uiToLayerId[wfsLayerMap[selectedLayer] || selectedLayer];
                    if (lid) { setLayerVisibility(lid, true); }
                    
                    // 显示查询结果列表
                    searchResults.innerHTML = '';
                    data.features.forEach((feature, index) => {
                        const props = feature.properties;
                        const item = document.createElement('div');
                        item.className = 'search-result-item';
                        
                        let displayText = '';
                        if (props.name) {
                            displayText = props.name;
                        } else if (props.road_name) {
                            displayText = props.road_name;
                        } else if (props.building_name) {
                            displayText = props.building_name;
                        } else {
                            displayText = `要素 ${index + 1}`;
                        }
                        
                        // 添加类型信息
                        if (props.type) {
                            displayText += ` (${props.type})`;
                        } else if (props.road_type) {
                            displayText += ` (${props.road_type})`;
                        } else if (props.building_type) {
                            displayText += ` (${props.building_type})`;
                        }
                        
                        item.textContent = displayText;
                        item.addEventListener('click', function() {
                            // 定位到该要素
                            const geometry = features[index].getGeometry();
                            if (geometry) {
                                const extent = geometry.getExtent();
                                
                                // 判断几何类型并设置不同的缩放级别
                                let zoomOptions = {
                                    padding: [50, 50, 50, 50],
                                    duration: 1000
                                };
                                
                                // 如果是点数据，设置合适的缩放级别
                                if (geometry.getType() === 'Point') {
                                    zoomOptions.maxZoom = 18; // 点数据放大到更近的级别
                                } else {
                                    // 对于线和面数据，使用默认的缩放控制
                                    zoomOptions.maxZoom = 16;
                                }
                                
                                map.getView().fit(extent, zoomOptions);
                            }
                        });
                        
                        searchResults.appendChild(item);
                    });
                    
                    // 定位到所有结果
                    if (features.length > 0) {
                        const extent = querySource.getExtent();
                        
                        // 判断结果中是否包含点数据
                        const hasPointData = features.some(feature => 
                            feature.getGeometry().getType() === 'Point'
                        );
                        
                        let zoomOptions = {
                            padding: [50, 50, 50, 50],
                            duration: 1000
                        };
                        
                        // 如果结果中包含点数据，设置合适的最大缩放级别
                        if (hasPointData) {
                            // 计算结果的边界范围
                            const width = extent[2] - extent[0];
                            const height = extent[3] - extent[1];
                            
                            // 如果范围很小（可能是单个点或几个点），设置合适的最大缩放
                            if (width < 100 && height < 100) {
                                zoomOptions.maxZoom = 18;
                            } else {
                                zoomOptions.maxZoom = 16;
                            }
                        } else {
                            zoomOptions.maxZoom = 16;
                        }
                        
                        map.getView().fit(extent, zoomOptions);
                }
                } else {
                    searchResults.innerHTML = '<div class="search-result-item">未找到匹配的结果</div>';
                }
            })
            .catch(error => {
                console.error('查询失败:', error);
                searchResults.innerHTML = '<div class="search-result-item">查询失败，请检查网络连接</div>';
            });
    }

    // 点击地图其他区域关闭查询面板
    map.getViewport().addEventListener('click', function(e) {
        if (searchPanel.style.display === 'block' && 
            !searchPanel.contains(e.target) && 
            e.target.id !== 'query-location') {
            searchPanel.style.display = 'none';
            document.getElementById('query-location').classList.remove('active');
        }
    });

    function fitToWmsLayer(url, layerName) {
        fetch(url + '?service=WMS&version=1.3.0&request=GetCapabilities')
            .then(function(r){return r.text();})
            .then(function(text){
                var parser = new DOMParser();
                var xml = parser.parseFromString(text, 'application/xml');
                var layers = xml.getElementsByTagName('Layer');
                for (var i=0; i<layers.length; i++){
                    var nameEl = layers[i].getElementsByTagName('Name')[0];
                    if (nameEl && nameEl.textContent === layerName) {
                        var bboxNode = layers[i].querySelector('BoundingBox[CRS="EPSG:3857"]') || layers[i].querySelector('BoundingBox[SRS="EPSG:3857"]');
                        if (bboxNode) {
                            var minx = parseFloat(bboxNode.getAttribute('minx'));
                            var miny = parseFloat(bboxNode.getAttribute('miny'));
                            var maxx = parseFloat(bboxNode.getAttribute('maxx'));
                            var maxy = parseFloat(bboxNode.getAttribute('maxy'));
                            var extent3857 = [minx,miny,maxx,maxy];
                            map.getView().fit(extent3857, {duration: 800, padding: [20,20,20,20]});
                            map.once('moveend', function(){ setScaleDenominator(1); });
                            var centerLonLat = ol.proj.toLonLat(ol.extent.getCenter(extent3857));
                            coordinateDisplay.textContent = `坐标: 经度: ${centerLonLat[0].toFixed(6)}, 纬度: ${centerLonLat[1].toFixed(6)}`;
                            return;
                        }
                        var llbbox = layers[i].getElementsByTagName('LatLonBoundingBox')[0];// 获取4个属性值
                        if (llbbox) {
                            var minx2 = parseFloat(llbbox.getAttribute('minx'));// 转换为浮点数
                            var miny2 = parseFloat(llbbox.getAttribute('miny'));// 转换为浮点数
                            var maxx2 = parseFloat(llbbox.getAttribute('maxx'));// 转换为浮点数
                            var maxy2 = parseFloat(llbbox.getAttribute('maxy'));// 转换为浮点数
                            var extent = ol.proj.transformExtent([minx2,miny2,maxx2,maxy2], 'EPSG:4326', 'EPSG:3857');// 转换为3857投影
                            map.getView().fit(extent, {duration: 800, padding: [20,20,20,20]});// 调整padding值以适应地图容器
                            map.once('moveend', function(){ setScaleDenominator(1); });
                            var centerLonLat2 = ol.proj.toLonLat(ol.extent.getCenter(extent));
                            coordinateDisplay.textContent = `坐标: 经度: ${centerLonLat2[0].toFixed(6)}, 纬度: ${centerLonLat2[1].toFixed(6)}`;
                            return;
                        }
                    }
                }
                // 未找到范围时回退
                var fallbackCenter = ol.proj.fromLonLat([126.682, 45.7840]);
                map.getView().setCenter(fallbackCenter);
                map.getView().setZoom(16);
                setScaleDenominator(1);
                var ll = ol.proj.toLonLat(fallbackCenter);
                coordinateDisplay.textContent = `坐标: 经度: ${ll[0].toFixed(6)}, 纬度: ${ll[1].toFixed(6)}`;
            })
            .catch(function(){
                var fallbackCenter2 = ol.proj.fromLonLat([126.682, 45.7840]);
                map.getView().setCenter(fallbackCenter2);
                map.getView().setZoom(16);
                setScaleDenominator(1);
                var ll2 = ol.proj.toLonLat(fallbackCenter2);
                coordinateDisplay.textContent = `坐标: 经度: ${ll2[0].toFixed(6)}, 纬度: ${ll2[1].toFixed(6)}`;
            });
    }

    fitToWmsLayer('/geoserver/szyuse/wms', 'szyuse:hgc');

}