d3.csv("data_ggsheet - data (1).csv").then(function(data) {
  // Chuyển kiểu dữ liệu số
  data.forEach(d => {
    d["Thành tiền"] = +d["Thành tiền"];
  });

  const width = 1500;
  const height = 600;
  const margin = { top: 50, right: 300, bottom: 100, left: 300 };

  // Biểu đồ 1: Doanh số theo Mặt hàng

  const dataItems = d3.rollups(
    data,
    v => ({
      total: d3.sum(v, d => d["Thành tiền"]),
      group: v[0]["Mã nhóm hàng"] + " - " + v[0]["Tên nhóm hàng"]
    }),
    d => d["Mã mặt hàng"] + " - " + d["Tên mặt hàng"]
  ).map(([item, obj]) => ({ item, total: obj.total, group: obj.group }));

  dataItems.sort((a, b) => d3.descending(a.total, b.total));
  const groups = Array.from(new Set(dataItems.map(d => d.group)));
  const color = d3.scaleOrdinal().domain(groups).range(d3.schemeTableau10);

  const svg1 = d3.select("#chart1").append("svg")
    .attr("width", width).attr("height", height);

  const x1 = d3.scaleLinear()
    .domain([0, d3.max(dataItems, d => d.total)])
    .range([margin.left, width - margin.right]);

  const y1 = d3.scaleBand()
    .domain(dataItems.map(d => d.item))
    .range([margin.top, height - margin.bottom])
    .padding(0.1);

  svg1.append("g").attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x1).tickFormat(d3.format(".2s")));
  svg1.append("g").attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y1));

  const tooltip = d3.select("body").append("div").attr("class", "tooltip")
    .style("position", "absolute").style("background", "#fff")
    .style("border", "1px solid #ccc").style("padding", "6px")
    .style("border-radius", "4px").style("pointer-events", "none")
    .style("display", "none");

  svg1.selectAll("rect").data(dataItems).enter().append("rect")
    .attr("x", margin.left).attr("y", d => y1(d.item))
    .attr("width", d => x1(d.total) - margin.left).attr("height", y1.bandwidth())
    .attr("fill", d => color(d.group))
    .on("mouseover", function(event, d) {
      tooltip.style("display", "block")
        .html(`<strong>${d.item}</strong><br/>Nhóm: ${d.group}<br/>Doanh thu: ${d3.format(",")(d.total)} VNĐ`);
      d3.select(this).attr("opacity", 0.8);
    })
    .on("mousemove", event => {
      tooltip.style("left", (event.pageX + 10) + "px")
             .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", function() {
      tooltip.style("display", "none");
      d3.select(this).attr("opacity", 1);
    });

  svg1.append("text").attr("x", width/2).attr("y", margin.top/2)
    .attr("text-anchor", "middle").style("font-size", "18px").style("font-weight", "bold")
    .text("Doanh số bán hàng theo Mặt hàng");

  const legend = svg1.append("g")
    .attr("transform", `translate(${width - margin.right + 20}, ${margin.top})`);

  groups.forEach((g, i) => {
    const row = legend.append("g").attr("transform", `translate(0, ${i * 20})`);
    row.append("rect").attr("width", 12).attr("height", 12).attr("fill", color(g));
    row.append("text").attr("x", 18).attr("y", 6).attr("dy", "0.35em").text(g).style("font-size", "12px");
  });

  svg1.selectAll("text.label").data(dataItems).enter().append("text")
    .attr("class", "label").attr("x", d => x1(d.total) + 5)
    .attr("y", d => y1(d.item) + y1.bandwidth() / 2).attr("dy", "0.35em")
    .text(d => d3.format(",")(d.total)).style("font-size", "12px");

  // =============================
  // Biểu đồ 2: Doanh số theo Nhóm hàng
  // =============================
  const dataGroup = d3.rollups(
    data, v => d3.sum(v, d => d["Thành tiền"]),
    d => d["Mã nhóm hàng"] + " - " + d["Tên nhóm hàng"]
  ).map(([group, total]) => ({ group, total }));

  dataGroup.sort((a, b) => d3.descending(a.total, b.total));
  const color2 = d3.scaleOrdinal().domain(dataGroup.map(d => d.group)).range(d3.schemeTableau10);

  const svg2 = d3.select("#chart2").append("svg")
    .attr("width", width).attr("height", height);

  const x2 = d3.scaleLinear()
    .domain([0, d3.max(dataGroup, d => d.total)])
    .range([margin.left, width - margin.right]);

  const y2 = d3.scaleBand()
    .domain(dataGroup.map(d => d.group))
    .range([margin.top, height - margin.bottom])
    .padding(0.1);

  svg2.append("g").attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x2).tickFormat(d3.format(".2s")));
  svg2.append("g").attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y2));

  const tooltip2 = d3.select("body").append("div").attr("class", "tooltip")
    .style("position", "absolute").style("background", "#fff")
    .style("border", "1px solid #ccc").style("padding", "6px")
    .style("border-radius", "4px").style("pointer-events", "none")
    .style("display", "none");

  svg2.selectAll("rect").data(dataGroup).enter().append("rect")
    .attr("x", margin.left).attr("y", d => y2(d.group))
    .attr("width", d => x2(d.total) - margin.left).attr("height", y2.bandwidth())
    .attr("fill", d => color2(d.group))
    .on("mouseover", function(event, d) {
      tooltip2.style("display", "block")
        .html(`<strong>${d.group}</strong><br/>Doanh thu: ${d3.format(",")(d.total)} VNĐ`);
      d3.select(this).attr("opacity", 0.8);
    })
    .on("mousemove", event => {
      tooltip2.style("left", (event.pageX + 10) + "px")
              .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", function() {
      tooltip2.style("display", "none");
      d3.select(this).attr("opacity", 1);
    });

  svg2.append("text").attr("x", width/2).attr("y", margin.top/2)
    .attr("text-anchor", "middle").style("font-size", "18px").style("font-weight", "bold")
    .text("Doanh số bán hàng theo Nhóm hàng");

  // =============================
  // Biểu đồ 3: Doanh số theo Tháng
  // =============================
  const parseDate = d3.timeParse("%Y-%m-%d %H:%M:%S");
  data.forEach(d => {
    const date = parseDate(d["Thời gian tạo đơn"]);
    d.month = date ? date.getMonth() + 1 : null;
  });

  const dataMonth = d3.rollups(
    data.filter(d => d.month !== null),
    v => d3.sum(v, d => d["Thành tiền"]),
    d => d.month
  ).map(([month, total]) => ({ month, total }));

  dataMonth.sort((a, b) => d3.ascending(a.month, b.month));

  const svg3 = d3.select("#chart3").append("svg")
    .attr("width", width).attr("height", height);

  const x3 = d3.scaleBand()
    .domain(dataMonth.map(d => "T" + String(d.month).padStart(2, "0")))
    .range([margin.left, width - margin.right]).padding(0.1);

  const y3 = d3.scaleLinear()
    .domain([0, d3.max(dataMonth, d => d.total)]).nice()
    .range([height - margin.bottom, margin.top]);

  const color3 = d3.scaleOrdinal(d3.schemeCategory10).domain(dataMonth.map(d => d.month));

  const tooltip3 = d3.select("body").append("div").attr("class", "tooltip")
    .style("position", "absolute").style("background", "#fff")
    .style("border", "1px solid #ccc").style("padding", "6px")
    .style("border-radius", "4px").style("pointer-events", "none")
    .style("display", "none");

  svg3.append("g").attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x3));
  svg3.append("g").attr("transform", `translate(${margin.left},0)`)
    .call(d3.axisLeft(y3).tickFormat(d3.format(".2s")));

  svg3.selectAll("rect").data(dataMonth).enter().append("rect")
    .attr("x", d => x3("T" + String(d.month).padStart(2, "0")))
    .attr("y", d => y3(d.total))
    .attr("width", x3.bandwidth())
    .attr("height", d => height - margin.bottom - y3(d.total))
    .attr("fill", d => color3(d.month))
    .on("mouseover", function(event, d) {
      tooltip3.style("display", "block")
        .html(`<strong>Tháng ${d.month}</strong><br/>Doanh số: ${d3.format(",")(d.total)}`);
      d3.select(this).attr("opacity", 0.8);
    })
    .on("mousemove", event => {
      tooltip3.style("left", (event.pageX + 10) + "px")
              .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", function() {
      tooltip3.style("display", "none");
      d3.select(this).attr("opacity", 1);
    });

  svg3.append("text").attr("x", width/2).attr("y", margin.top/2)
    .attr("text-anchor", "middle").style("font-size", "18px").style("font-weight", "bold")
    .text("Doanh số bán hàng theo Tháng");

// =============================
// Biểu đồ 4: Doanh thu trung bình theo Ngày trong tuần
// =============================
  const parseTime = d3.timeParse("%Y-%m-%d %H:%M:%S");
  data.forEach(d => {
    d.date = parseTime(d["Thời gian tạo đơn"]);
    d.value = +d["Thành tiền"];
    d.qty = +d["SL"];
  });

  const daysMap = {0:"CN",1:"Thứ 2",2:"Thứ 3",3:"Thứ 4",4:"Thứ 5",5:"Thứ 6",6:"Thứ 7"};

  const minDate = d3.min(data, d => d.date);
  const maxDate = d3.max(data, d => d.date);
  const allDays = d3.timeDay.range(d3.timeDay.floor(minDate), d3.timeDay.ceil(maxDate));
  const calendar = allDays.map(d => ({ date: d, weekday: daysMap[d.getDay()] }));

  const agg = d3.rollups(
    data,
    v => ({ TongDoanhThu: d3.sum(v, d => d.value), TongSoLuong: d3.sum(v, d => d.qty) }),
    d => daysMap[d.date.getDay()]
  );
  const aggMap = new Map(agg);

  const dayCount = d3.rollups(calendar, v => v.length, d => d.weekday);

  let dataWeekday = dayCount.map(([day, SoNgay]) => {
    const aggRow = aggMap.get(day) || {TongDoanhThu:0, TongSoLuong:0};
    return { name: day, avg: aggRow.TongDoanhThu / SoNgay, avgQty: aggRow.TongSoLuong / SoNgay };
  });

  const orderDays = ["Thứ 2","Thứ 3","Thứ 4","Thứ 5","Thứ 6","Thứ 7","CN"];
  dataWeekday.sort((a,b) => orderDays.indexOf(a.name) - orderDays.indexOf(b.name));

  const margin4 = {top:50,right:300,bottom:100,left:300},
        width4 = 1500 - margin4.left - margin4.right,
        height4 = 600 - margin4.top - margin4.bottom;

  const svg4 = d3.select("#chart4").append("svg")
    .attr("width", width4 + margin4.left + margin4.right)
    .attr("height", height4 + margin4.top + margin4.bottom)
    .append("g")
    .attr("transform", `translate(${margin4.left},${margin4.top})`);

  const x4 = d3.scaleBand().domain(orderDays).range([0,width4]).padding(0.2);
  const y4 = d3.scaleLinear().domain([0, d3.max(dataWeekday, d => d.avg)]).nice().range([height4,0]);

  // Màu theo ngày trong tuần
  const color4 = d3.scaleOrdinal()
    .domain(orderDays)
    .range(d3.schemeSet2); // bộ màu đẹp, bạn có thể đổi scheme khác

  // Tooltip
  const tooltip4 = d3.select("body").append("div")
    .attr("class", "tooltip")
    .style("position", "absolute")
    .style("background", "#fff")
    .style("border", "1px solid #ccc")
    .style("padding", "6px")
    .style("border-radius", "4px")
    .style("pointer-events", "none")
    .style("display", "none");

  svg4.append("g").attr("transform", `translate(0,${height4})`).call(d3.axisBottom(x4));
  svg4.append("g").call(d3.axisLeft(y4).tickFormat(d => d/1_000_000 + "M"));

  svg4.selectAll("rect").data(dataWeekday).enter().append("rect")
    .attr("x", d => x4(d.name)).attr("y", d => y4(d.avg))
    .attr("width", x4.bandwidth()).attr("height", d => height4 - y4(d.avg))
    .attr("fill", d => color4(d.name))
    .on("mouseover", function(event, d) {
      tooltip4.style("display", "block")
        .html(`<strong>${d.name}</strong><br/>Doanh thu TB: ${d3.format(",.0f")(d.avg)} VNĐ<br/>SL TB: ${d3.format(",.0f")(d.avgQty)}`)
        .style("left", (event.pageX + 10) + "px")
        .style("top", (event.pageY - 28) + "px");
      d3.select(this).attr("opacity", 0.8);
    })
    .on("mousemove", function(event) {
      tooltip4.style("left", (event.pageX + 10) + "px")
              .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", function() {
      tooltip4.style("display", "none");
      d3.select(this).attr("opacity", 1);
    });

  svg4.append("text").attr("x", width4/2).attr("y", -10)
    .attr("text-anchor", "middle").style("font-size", "16px")
    .text("Doanh thu trung bình theo Ngày trong tuần");

  // =============================
  // Biểu đồ 5: Doanh thu trung bình theo Ngày trong tháng
  // =============================

  // Parse lại thời gian
  const parseTime5 = d3.timeParse("%Y-%m-%d %H:%M:%S");
  data.forEach(d => {
    d.date5 = parseTime5(d["Thời gian tạo đơn"]);
    d.value5 = +d["Thành tiền"];
    d.qty5 = +d["SL"];
  });

  // Lấy ngày trong tháng
  const agg5 = d3.rollups(
    data.filter(d => d.date5),
    v => ({
      TongDoanhThu: d3.sum(v, d => d.value5),
      TongSKU: d3.sum(v, d => d.qty5),
      SoNgay: d3.timeDay.count(
        d3.timeDay.floor(d3.min(v, d => d.date5)),
        d3.timeDay.offset(d3.max(v, d => d.date5), 1)
      )
    }),
    d => d.date5.getDate()
  );

  let dataDay = agg5.map(([day, obj]) => ({
    name: "Ngày " + String(day).padStart(2, "0"),
    avg: obj.TongDoanhThu / obj.SoNgay,
    avgQty: obj.TongSKU / obj.SoNgay
  }));

  dataDay.sort((a, b) => d3.ascending(+a.name.split(" ")[1], +b.name.split(" ")[1]));

  const margin5 = { top: 50, right: 300, bottom: 100, left: 300 },
        width5 = 1500 - margin5.left - margin5.right,
        height5 = 600 - margin5.top - margin5.bottom;

  const svg5 = d3.select("#chart5").append("svg")
    .attr("width", width5 + margin5.left + margin5.right)
    .attr("height", height5 + margin5.top + margin5.bottom)
    .append("g")
    .attr("transform", `translate(${margin5.left},${margin5.top})`);

  const x5 = d3.scaleBand()
    .domain(dataDay.map(d => d.name))
    .range([0, width5])
    .padding(0.2);

  const y5 = d3.scaleLinear()
    .domain([0, d3.max(dataDay, d => d.avg)]).nice()
    .range([height5, 0]);

  const color5 = d3.scaleOrdinal()
    .domain(dataDay.map(d => d.name))
    .range(d3.schemeSet3);

  // Tooltip
  const tooltip5 = d3.select("body").append("div")
    .attr("class", "tooltip")
    .style("position", "absolute")
    .style("background", "#fff")
    .style("border", "1px solid #ccc")
    .style("padding", "6px")
    .style("border-radius", "4px")
    .style("pointer-events", "none")
    .style("display", "none");

  svg5.append("g")
    .attr("transform", `translate(0,${height5})`)
    .call(d3.axisBottom(x5).tickValues(x5.domain().filter((d, i) => i % 2 === 0))) // hiển thị cách ngày cho đỡ rối
    .selectAll("text")
    .attr("transform", "rotate(-45)")
    .style("text-anchor", "end");

  svg5.append("g")
    .call(d3.axisLeft(y5).tickFormat(d => d / 1_000_000 + "M"));

  svg5.selectAll("rect").data(dataDay).enter().append("rect")
    .attr("x", d => x5(d.name))
    .attr("y", d => y5(d.avg))
    .attr("width", x5.bandwidth())
    .attr("height", d => height5 - y5(d.avg))
    .attr("fill", d => color5(d.name))
    .on("mouseover", function(event, d) {
      tooltip5.style("display", "block")
        .html(`<strong>${d.name}</strong><br/>Doanh thu TB: ${d3.format(",.0f")(d.avg)} VNĐ<br/>SKU TB: ${d3.format(",.0f")(d.avgQty)}`)
        .style("left", (event.pageX + 10) + "px")
        .style("top", (event.pageY - 28) + "px");
      d3.select(this).attr("opacity", 0.8);
    })
    .on("mousemove", function(event) {
      tooltip5.style("left", (event.pageX + 10) + "px")
              .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", function() {
      tooltip5.style("display", "none");
      d3.select(this).attr("opacity", 1);
    });

  svg5.append("text")
    .attr("x", width5 / 2)
    .attr("y", -10)
    .attr("text-anchor", "middle")
    .style("font-size", "16px")
    .text("Doanh thu trung bình theo Ngày trong tháng");
   // Parse datetime
  const parseTime6 = d3.timeParse("%Y-%m-%d %H:%M:%S");
  data.forEach(d => {
    d.date6 = parseTime6(d["Thời gian tạo đơn"]);
    d.value6 = +d["Thành tiền"];
    d.qty6 = +d["SL"];
  });

  // Gom theo giờ
  const agg6 = d3.rollups(
    data.filter(d => d.date6),
    v => ({
      TongDoanhThu: d3.sum(v, d => d.value6),
      TongSoLuong: d3.sum(v, d => d.qty6),
      SoNgay: d3.timeDay.count(
        d3.timeDay.floor(d3.min(v, d => d.date6)),
        d3.timeDay.offset(d3.max(v, d => d.date6), 1)
      )
    }),
    d => d.date6.getHours()
  );

  // Tính trung bình và format label khung giờ
  let dataHour = agg6.map(([hour, obj]) => ({
    hour: hour,
    range: `${String(hour).padStart(2,"0")}:00-${String(hour).padStart(2,"0")}:59`,
    avg: obj.SoNgay > 0 ? obj.TongDoanhThu / obj.SoNgay : 0,
    avgQty: obj.SoNgay > 0 ? obj.TongSoLuong / obj.SoNgay : 0
  }));

  // Sắp xếp theo giờ
  dataHour.sort((a,b) => d3.ascending(a.hour, b.hour));

  // Chart size
  const margin6 = { top: 50, right: 300, bottom: 100, left: 300 },
        width6 = 1500 - margin6.left - margin6.right,
        height6 = 600 - margin6.top - margin6.bottom;

  const svg6 = d3.select("#chart6")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  // Scales
  const x6 = d3.scaleBand()
    .domain(dataHour.map(d => d.range))
    .range([0, width])
    .padding(0.2);

  const y6 = d3.scaleLinear()
    .domain([0, d3.max(dataHour, d => d.avg)]).nice()
    .range([height, 0]);

  const color6 = d3.scaleOrdinal()
    .domain(dataHour.map(d => d.range))
    .range(d3.schemeTableau10);

  // Axes
  svg6.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x6))
    .selectAll("text")
    .attr("transform", "rotate(45)")
    .style("text-anchor", "start");

  svg6.append("g")
    .call(d3.axisLeft(y6).tickFormat(d => {
      if (d >= 1e6) return (d/1e6).toFixed(1) + "M";
      if (d >= 1e3) return (d/1e3).toFixed(0) + "K";
      return d;
    }));

  // Tooltip
  const tooltip6 = d3.select("body").append("div")
    .attr("class", "tooltip")
    .style("display", "none")
    .style("position", "absolute")
    .style("background", "#fff")
    .style("border", "1px solid #ccc")
    .style("padding", "8px")
    .style("border-radius", "5px");

  // Bars
  svg6.selectAll("rect")
    .data(dataHour)
    .enter().append("rect")
    .attr("x", d => x6(d.range))
    .attr("y", d => y6(d.avg))
    .attr("width", x6.bandwidth())
    .attr("height", d => height - y6(d.avg))
    .attr("fill", d => color6(d.range))
    .on("mouseover", function(event, d) {
      tooltip6.style("display", "block")
        .html(
          `<strong>${d.range}</strong><br/>
          Doanh thu TB: ${d3.format(",")(Math.floor(d.avg))} VNĐ<br/>
          SKU TB: ${Math.floor(d.avgQty)}`
        )
        .style("left", (event.pageX + 10) + "px")
        .style("top", (event.pageY - 28) + "px");
      d3.select(this).attr("opacity", 0.8);
    })
    .on("mousemove", function(event) {
      tooltip6
        .style("left", (event.pageX + 10) + "px")
        .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", function() {
      tooltip6.style("display", "none");
      d3.select(this).attr("opacity", 1);
    });

  // Title
  svg6.append("text")
    .attr("x", width / 2)
    .attr("y", -10)
    .attr("text-anchor", "middle")
    .style("font-size", "16px")
    .style("font-weight", "bold")
    .text("Doanh thu trung bình theo Khung giờ");
// Biểu đồ 7
  // Gom theo Mã nhóm hàng + Tên nhóm hàng
  const groupProb = d3.rollups(
    data,
    v => new Set(v.map(d => d["Mã đơn hàng"])).size, // count distinct đơn hàng
    d => d["Mã nhóm hàng"],
    d => d["Tên nhóm hàng"]
  );

  // Tổng số đơn hàng duy nhất
  const totalOrders = new Set(data.map(d => d["Mã đơn hàng"])).size;

  // Chuyển thành mảng dữ liệu
  let dataProb = [];
  groupProb.forEach(([ma, arr]) => {
    arr.forEach(([ten, soDon]) => {
      dataProb.push({
        nhom: `[${ma}]${ten}`,
        prob: soDon / totalOrders
      });
    });
  });

  // Sắp xếp giảm dần
  dataProb.sort((a, b) => d3.descending(a.prob, b.prob));

  // Kích thước chart
  const margin7 = { top: 50, right: 200, bottom: 80, left: 200 },
        width7 = 1500 - margin7.left - margin7.right,
        height7 = 600 - margin7.top - margin7.bottom;

  const svg7 = d3.select("#chart7")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  // Scales
  const y7 = d3.scaleBand()
    .domain(dataProb.map(d => d.nhom))
    .range([0, height])
    .padding(0.2);

  const x7 = d3.scaleLinear()
    .domain([0, d3.max(dataProb, d => d.prob)]).nice()
    .range([0, width]);

  const color7 = d3.scaleOrdinal()
    .domain(dataProb.map(d => d.nhom))
    .range(d3.schemeTableau10);

  // Axes
  svg7.append("g")
    .call(d3.axisLeft(y7));

  svg7.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x7).tickFormat(d3.format(".0%")));

  // Tooltip
  const tooltip7 = d3.select("body").append("div")
    .attr("class", "tooltip")
    .style("display", "none")
    .style("position", "absolute")
    .style("background", "#fff")
    .style("border", "1px solid #ccc")
    .style("padding", "8px")
    .style("border-radius", "5px");

  // Vẽ bar
  svg7.selectAll("rect")
    .data(dataProb)
    .enter().append("rect")
    .attr("y", d => y7(d.nhom))
    .attr("x", 0)
    .attr("height", y7.bandwidth())
    .attr("width", d => x7(d.prob))
    .attr("fill", d => color7(d.nhom))
    .on("mouseover", function(event, d) {
      tooltip7.style("display", "block")
        .html(
          `<strong>Nhóm hàng:</strong> ${d.nhom}<br/>
           <strong>Xác suất bán:</strong> ${(d.prob*100).toFixed(1)}%`
        )
        .style("left", (event.pageX + 10) + "px")
        .style("top", (event.pageY - 28) + "px");
      d3.select(this).attr("opacity", 0.8);
    })
    .on("mousemove", function(event) {
      tooltip7
        .style("left", (event.pageX + 10) + "px")
        .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", function() {
      tooltip7.style("display", "none");
      d3.select(this).attr("opacity", 1);
    });

  // Label % trên bar
  svg7.selectAll("text.label")
    .data(dataProb)
    .enter().append("text")
    .attr("class", "label")
    .attr("x", d => x7(d.prob) - 5)
    .attr("y", d => y7(d.nhom) + y7.bandwidth()/2)
    .attr("dy", ".35em")
    .attr("text-anchor", "end")
    .style("fill", "#fff")
    .style("font-size", "12px")
    .text(d => (d.prob*100).toFixed(1) + "%");

  // Title
  svg7.append("text")
    .attr("x", width / 2)
    .attr("y", -15)
    .attr("text-anchor", "middle")
    .style("font-size", "16px")
    .style("font-weight", "bold")
    .text("Xác suất bán hàng theo Nhóm hàng");

// ==================== Chart 8 (D3.js) ====================
// ==================== Chart 8 (D3.js) - FIX denominator ====================
// Xác suất bán hàng của Nhóm hàng theo Tháng (line chart, màu theo nhóm, tooltip)

data.forEach(d => {
  const dt = new Date(d["Thời gian tạo đơn"]);
  d._validDate = !isNaN(dt);
  d.Thang = d._validDate ? `Tháng ${String(dt.getMonth() + 1).padStart(2, "0")}` : null;
});

// nested: count distinct Mã đơn hàng theo Tháng -> Nhóm
const nested = d3.rollups(
  data.filter(d => d.Thang),
  v => new Set(v.map(d => d["Mã đơn hàng"])).size,
  d => d.Thang,
  d => `[${d["Mã nhóm hàng"]}] ${d["Tên nhóm hàng"]}`
);

if (!nested || nested.length === 0) {
  console.warn("Chart8: không có dữ liệu hợp lệ để vẽ.");
} else {
  // chuyển nested -> Map(thang -> Map(nhom -> count))
  const monthMap = new Map(nested.map(([thang, arr]) => [thang, new Map(arr)]));

  // months sorted (theo số tháng)
  const months = Array.from(monthMap.keys()).sort((a,b)=>{
    const na = parseInt((a.match(/\d+/)||[0])[0],10);
    const nb = parseInt((b.match(/\d+/)||[0])[0],10);
    return na - nb;
  });

  // unique groups across months
  const groups = Array.from(new Set(Array.from(monthMap.values()).flatMap(m => Array.from(m.keys()))));

  // NEW: denomMap = distinct orders per month (correct denominator)
  const denomMap = new Map();
  months.forEach(th => {
    const orders = new Set(
      data
        .filter(d => d.Thang === th)
        .map(d => d["Mã đơn hàng"])
    );
    denomMap.set(th, orders.size || 0);
  });

  // series: mỗi nhóm 1 series với prob = count_in_group / distinct_orders_in_month
  const series = groups.map(g => ({
    name: g,
    values: months.map(th => {
      const count = (monthMap.get(th) && (monthMap.get(th).get(g) || 0)) || 0;
      const denom = denomMap.get(th) || 0;
      const prob = denom ? (count / denom) : 0;
      return { Thang: th, prob: prob };
    })
  }));

  // kích thước + SVG (xoá nội dung cũ trước khi vẽ)
  const margin8 = { top: 50, right: 300, bottom: 100, left: 300 },
        width8 = 1500 - margin8.left - margin8.right,
        height8 = 600 - margin8.top - margin8.bottom;

  d3.select("#chart8").selectAll("*").remove();

  const svg8 = d3.select("#chart8")
    .append("svg")
    .attr("width", width8 + margin8.left + margin8.right)
    .attr("height", height8 + margin8.top + margin8.bottom)
    .append("g")
    .attr("transform", `translate(${margin8.left},${margin8.top})`);

  // scales
  const x8 = d3.scalePoint().domain(months).range([0, width8]).padding(0.5);

  const yMax = d3.max(series, s => d3.max(s.values, v => v.prob)) || 0;
  // auto fit: đảm bảo ít nhất 70% hiển thị như yêu cầu (nếu muốn cố định 0.7 thay Math.max(yMax,0.7))
  const yDomainMax = Math.max(yMax, 0.7);

  const y8 = d3.scaleLinear().domain([0, yDomainMax]).nice().range([height8, 0]);

  const color8 = d3.scaleOrdinal().domain(groups).range(d3.schemeTableau10);

  // grid lines (như mẫu)
  svg8.append("g").attr("class", "grid")
    .selectAll("line")
    .data(y8.ticks(7))
    .enter()
    .append("line")
    .attr("x1", 0).attr("x2", width8)
    .attr("y1", d => y8(d)).attr("y2", d => y8(d))
    .style("stroke", "#eee");

  // axes
  svg8.append("g").attr("transform", `translate(0,${height8})`).call(d3.axisBottom(x8));
  const tickStep = 0.1;
  const ticksArr = d3.range(0, yDomainMax + 0.0001, tickStep);
  svg8.append("g").call(d3.axisLeft(y8).tickValues(ticksArr).tickFormat(d3.format(".0%")));

  // tooltip (một duy nhất cho chart8)
  // remove previous tooltip8 nếu có
  d3.select("#tooltip8").remove();
  const tooltip8 = d3.select("body").append("div")
    .attr("id", "tooltip8")
    .attr("class", "tooltip")
    .style("position","absolute")
    .style("background","#fff")
    .style("border","1px solid #ccc")
    .style("padding","8px")
    .style("border-radius","6px")
    .style("pointer-events","none")
    .style("display","none")
    .style("font-size","13px");

  // line generator
  const line = d3.line().defined(d => d !== undefined).x(d => x8(d.Thang)).y(d => y8(d.prob));

  // draw lines + points
  series.forEach((s, i) => {
    svg8.append("path")
      .datum(s.values)
      .attr("fill", "none")
      .attr("stroke", color8(s.name))
      .attr("stroke-width", 2)
      .attr("d", line);

    svg8.selectAll(`.dot-${i}`)
      .data(s.values)
      .enter()
      .append("circle")
      .attr("class", `dot-${i}`)
      .attr("cx", d => x8(d.Thang))
      .attr("cy", d => y8(d.prob))
      .attr("r", 4)
      .attr("fill", color8(s.name))
      .on("mouseover", function(event, d) {
        tooltip8.style("display", "block")
          .html(`<strong>${s.name}</strong><br/>${d.Thang}<br/>Xác suất: ${(d.prob*100).toFixed(1)}%`);
        d3.select(this).attr("r", 6);
      })
      .on("mousemove", function(event) {
        tooltip8.style("left", (event.pageX + 12) + "px").style("top", (event.pageY - 28) + "px");
      })
      .on("mouseout", function() {
        tooltip8.style("display", "none");
        d3.select(this).attr("r", 4);
      });
  });

  // title
  svg8.append("text")
    .attr("x", width8 / 2)
    .attr("y", -20)
    .attr("text-anchor", "middle")
    .style("font-size", "16px")
    .style("font-weight", "bold")
    .text("Xác suất Bán hàng của Nhóm hàng theo Tháng");


// ================= Chart 9 =====================
// Xác suất Bán hàng của Mặt hàng theo Nhóm hàng
// Công thức: probability(product) = DISTINCTCOUNT(Orders containing product) / DISTINCTCOUNT(Orders in that group)

// ensure container exists
let container9 = d3.select("#dashboard9");
if (container9.empty()) {
  container9 = d3.select("body").append("div").attr("id", "dashboard9");
}

container9.html(""); // clear previous if any

container9.append("h3")
  .style("text-align", "center")
  .style("font-size", "20px")
  .style("margin", "8px 0 18px")
  .text("Xác suất Bán hàng của Mặt hàng theo Nhóm hàng");

// group by group (Mã nhóm + Tên nhóm)
const groups9 = d3.group(data, d => (d["Mã nhóm hàng"] || "").toString().trim() + " - " + (d["Tên nhóm hàng"] || "").toString().trim());

// build grid (2 rows x 3 cols responsive)
const grid9 = container9.append("div")
  .style("display", "grid")
  .style("grid-template-columns", "repeat(3, 1fr)")
  .style("gap", "24px")
  .style("align-items", "start")
  .style("padding", "0 16px");

// For each group build a small horizontal bar chart
groups9.forEach((rows, groupKey) => {
  // parse mã & tên for nicer title
  const parts = groupKey.split(" - ");
  const maNhom = parts[0] || "";
  const tenNhom = parts.slice(1).join(" - ") || "";

  // total distinct orders in this group (denominator)
  const ordersInGroup = new Set(rows.map(r => r["Mã đơn hàng"])).size;

  // group by product (Mã mặt hàng + Tên mặt hàng)
  const byProduct = d3.group(rows, d => (d["Mã mặt hàng"] || "").toString().trim() + " - " + (d["Tên mặt hàng"] || "").toString().trim());

  // prepare chart data
  let chartData = Array.from(byProduct, ([productLabel, recs]) => {
    const ordersWithProduct = new Set(recs.map(r => r["Mã đơn hàng"])).size;
    const prob = ordersInGroup ? (ordersWithProduct / ordersInGroup) : 0;
    return { product: productLabel, ordersWithProduct, prob };
  });

  // sort by prob desc
  chartData.sort((a,b) => d3.descending(a.prob, b.prob));

  // short-circuit if no products
  if (chartData.length === 0) {
    const emptyDiv = grid9.append("div").style("padding", "10px").style("min-height", "80px");
    emptyDiv.append("h4").text(`[${maNhom}] ${tenNhom}`).style("text-align","center");
    emptyDiv.append("div").text("Không có dữ liệu").style("text-align","center").style("color","#777");
    return;
  }

  // wrapper
  const chartDiv = grid9.append("div")
    .style("background","#fff")
    .style("padding","8px 12px")
    .style("border-radius","4px")
    .style("box-shadow","rgba(0,0,0,0.03) 0 1px 3px");

  // title: [Mã] Tên
  chartDiv.append("h4")
    .text(`[${maNhom}] ${tenNhom}`)
    .style("text-align","center")
    .style("color","#d36b6b")
    .style("margin","6px 0 10px")
    .style("font-weight","700");

  // svg size
  const svgW = 360;
  const svgH = Math.max(60, chartData.length * 28 + 30);

  const svg = chartDiv.append("svg")
    .attr("width", svgW)
    .attr("height", svgH);

  // scales: domain 0..maxProb (so bars fill nicely)
  const maxProb = d3.max(chartData, d => d.prob) || 0;
  const x = d3.scaleLinear().domain([0, Math.max(maxProb, 0.2)]) // ensure visible min width
    .range([0, svgW - 140]); // leave space for labels

  const y = d3.scaleBand().domain(chartData.map(d => d.product))
    .range([20, svgH - 10]).padding(0.15);

  // tooltip
  const tipId = `tooltip9-${maNhom.replace(/\W/g,'')}`;
  d3.select(`#${tipId}`).remove();
  const tooltip9 = d3.select("body").append("div")
    .attr("id", tipId)
    .attr("class","tooltip")
    .style("position","absolute")
    .style("background","#fff")
    .style("border","1px solid #ccc")
    .style("padding","8px")
    .style("border-radius","6px")
    .style("pointer-events","none")
    .style("display","none");

  // bars
  svg.selectAll("rect")
    .data(chartData)
    .enter()
    .append("rect")
    .attr("x", 120)
    .attr("y", d => y(d.product))
    .attr("height", y.bandwidth())
    .attr("width", d => x(d.prob))
    .attr("fill", (d,i) => d3.schemeTableau10[i % 10])
    .on("mouseover", function(event, d) {
      tooltip9.style("display","block")
        .html(
          `<strong>${d.product}</strong><br/>
           Đơn chứa SP: <strong>${d.ordersWithProduct}</strong><br/>
           Tổng đơn nhóm: <strong>${ordersInGroup}</strong><br/>
           Xác suất: <strong>${(d.prob*100).toFixed(1)}%</strong>`
        );
      d3.select(this).attr("opacity", 0.85);
    })
    .on("mousemove", function(event) {
      tooltip9.style("left", (event.pageX + 12) + "px")
              .style("top",  (event.pageY - 28) + "px");
    })
    .on("mouseout", function() {
      tooltip9.style("display","none");
      d3.select(this).attr("opacity", 1);
    });

  // product names (y labels) at left
  svg.selectAll("text.prod")
    .data(chartData)
    .enter()
    .append("text")
    .attr("class","prod")
    .attr("x", 115)
    .attr("y", d => y(d.product) + y.bandwidth()/1.5)
    .attr("text-anchor","end")
    .text(d => d.product)
    .style("font-size","11px")
    .style("fill","#444");

  // value labels (percent) at end of bar
  svg.selectAll("text.val")
    .data(chartData)
    .enter()
    .append("text")
    .attr("class","val")
    .attr("x", d => 120 + x(d.prob) + 6)
    .attr("y", d => y(d.product) + y.bandwidth()/1.5)
    .text(d => (d.prob*100).toFixed(1) + "%")
    .style("font-size","11px")
    .style("fill","#222");

// ================= Chart 10 (SỬA: denom theo group-month, Y domain riêng cho từng group) =====================
{
  // Chuẩn bị field Thang (T01..T12)
  data.forEach(d => {
    const dt = new Date(d["Thời gian tạo đơn"]);
    d._validDate = !isNaN(dt);
    d._Thang = d._validDate ? `T${String(dt.getMonth() + 1).padStart(2, "0")}` : null;
  });

  // Danh sách tháng (sorted)
  const months10 = Array.from(new Set(data.filter(d => d._Thang).map(d => d._Thang)))
    .sort((a,b) => +a.slice(1) - +b.slice(1));

  if (months10.length === 0) {
    console.warn("Chart10: không có tháng hợp lệ để vẽ.");
  } else {
    // Group theo Nhóm hàng: key = "[Mã nhóm] Tên nhóm"
    const groupsMap = d3.group(
      data.filter(d => d._Thang),
      d => `[${d["Mã nhóm hàng"]}] ${d["Tên nhóm hàng"]}`
    );

    // Clear container
    d3.select("#chart10").selectAll("*").remove();
    const container = d3.select("#chart10").style("padding", "8px");

    // Tiêu đề chung
    container.append("h3")
      .text("Xác suất bán hàng của Mặt hàng theo Nhóm hàng theo Tháng")
      .style("text-align", "center")
      .style("margin-bottom", "12px")
      .style("font-size", "18px")
      .style("font-weight", "600");

    // Grid layout (3 cột)
    const groupKeys = Array.from(groupsMap.keys());
    const cols = 3;
    const grid = container.append("div")
      .style("display", "grid")
      .style("grid-template-columns", `repeat(${cols}, 1fr)`)
      .style("gap", "20px");

    // Panel drawing size
    const panelWidth = 460;
    const panelHeight = 320;
    const inner = { top: 28, right: 16, bottom: 40, left: 40 };
    const innerW = panelWidth - inner.left - inner.right;
    const innerH = panelHeight - inner.top - inner.bottom;

    const color = d3.scaleOrdinal(d3.schemeTableau10);

    // Tạo panels dữ liệu (tính denom riêng cho từng group-month)
    groupKeys.forEach(groupLabel => {
      const rowsInGroup = groupsMap.get(groupLabel);

      // denomGroup: số đơn DISTINCT cho mỗi tháng nhưng *chỉ cho nhóm này*
      const denomGroup = new Map();
      months10.forEach(m => {
        const orders = new Set(rowsInGroup.filter(r => r._Thang === m).map(r => r["Mã đơn hàng"]));
        denomGroup.set(m, orders.size || 0);
      });

      // Danh sách sản phẩm trong nhóm (label = "[Mã mặt hàng] Tên mặt hàng")
      const productLabels = Array.from(new Set(rowsInGroup.map(r => `[${r["Mã mặt hàng"]}] ${r["Tên mặt hàng"]}`)));

      // Series cho từng sản phẩm
      const series = productLabels.map(prodLabel => {
        const values = months10.map(m => {
          const rowsMatch = rowsInGroup.filter(r => r._Thang === m && (`[${r["Mã mặt hàng"]}] ${r["Tên mặt hàng"]}`) === prodLabel);
          const countDistinct = new Set(rowsMatch.map(r => r["Mã đơn hàng"])).size;
          const denom = denomGroup.get(m) || 0;
          const prob = denom ? (countDistinct / denom) : 0;
          return { month: m, probability: prob };
        });
        return { product: prodLabel, values };
      });

      // === Y domain riêng cho panel này ===
      const allProb = series.flatMap(s => s.values.map(v => v.probability));
      const maxProb = d3.max(allProb) || 0;
      const yDomainMax = maxProb < 0.5 ? 0.5 : (maxProb < 0.8 ? 0.8 : 1);

      // === Vẽ panel ===
      const div = grid.append("div");

      // Title panel
      div.append("div")
        .style("text-align", "center")
        .style("color", "#d36b6b")
        .style("font-weight", "600")
        .style("margin-bottom", "6px")
        .text(groupLabel);

      const svg = div.append("svg")
        .attr("width", panelWidth)
        .attr("height", panelHeight);

      const g = svg.append("g")
        .attr("transform", `translate(${inner.left},${inner.top})`);

      // scales
      const x = d3.scalePoint().domain(months10).range([0, innerW]).padding(0.5);
      const y = d3.scaleLinear().domain([0, yDomainMax]).range([innerH, 0]);

      // gridlines
      const yTicks = d3.range(0, yDomainMax + 0.0001, yDomainMax / 5);
      g.append("g").selectAll("line.grid-y")
        .data(yTicks).enter()
        .append("line")
        .attr("x1", 0).attr("x2", innerW)
        .attr("y1", d => y(d)).attr("y2", d => y(d))
        .style("stroke", "#eee");

      // axes
      g.append("g")
        .attr("transform", `translate(0,${innerH})`)
        .call(d3.axisBottom(x))
        .selectAll("text")
        .attr("transform", "translate(0,6)")
        .style("font-size", "11px");

      g.append("g")
        .call(d3.axisLeft(y).tickFormat(d3.format(".0%")))
        .selectAll("text")
        .style("font-size", "11px");

      // line generator
      const line = d3.line()
        .x(d => x(d.month))
        .y(d => y(d.probability));

      // draw series for this panel
      series.forEach((s, i) => {
        // line
        g.append("path")
          .datum(s.values)
          .attr("fill", "none")
          .attr("stroke", color(s.product))
          .attr("stroke-width", 2)
          .attr("d", line);

        // points + tooltip
        g.selectAll(`.dot-${groupLabel}-${i}`)
          .data(s.values)
          .enter()
          .append("circle")
          .attr("class", `dot-${groupLabel}-${i}`)
          .attr("cx", d => x(d.month))
          .attr("cy", d => y(d.probability))
          .attr("r", 3.2)
          .attr("fill", color(s.product))
          .append("title")
          .text(d => `${s.product}\n${d.month}: ${(d.probability * 100).toFixed(1)}%`);
      });
    });
  }
}
// ================= End Chart 10 =====================
// ================= Chart 11 =====================
{
  // Gom dữ liệu theo khách hàng, đếm số đơn DISTINCT
  const customerOrders = d3.rollup(
    data,
    v => new Set(v.map(d => d["Mã đơn hàng"])).size,
    d => d["Mã khách hàng"]
  );

  const arr = Array.from(customerOrders, ([customer, soLanMua]) => ({ customer, soLanMua }));

  // Gom phân phối: mỗi số lần mua → số khách hàng
  const distMap = d3.rollup(
    arr,
    v => v.length,
    d => d.soLanMua
  );

  const dist = Array.from(distMap, ([soLanMua, count]) => ({ soLanMua, count }))
    .sort((a, b) => a.soLanMua - b.soLanMua);

  // Clear container
  d3.select("#chart11").selectAll("*").remove();

  const margin = { top: 40, right: 20, bottom: 40, left: 60 };
  const width = 1000, height = 500;
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  const svg = d3.select("#chart11").append("svg")
    .attr("width", width)
    .attr("height", height);

  const g = svg.append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  // scales
  const x = d3.scaleBand()
    .domain(dist.map(d => d.soLanMua))
    .range([0, innerW])
    .padding(0.2);

  const y = d3.scaleLinear()
    .domain([0, d3.max(dist, d => d.count)])
    .nice()
    .range([innerH, 0]);

  // axes
  g.append("g")
    .attr("transform", `translate(0,${innerH})`)
    .call(d3.axisBottom(x));

  g.append("g")
    .call(d3.axisLeft(y));

  // tooltip div
  const tooltip = d3.select("#chart11")
    .append("div")
    .style("position", "absolute")
    .style("background", "white")
    .style("border", "1px solid #ccc")
    .style("border-radius", "6px")
    .style("padding", "6px 10px")
    .style("font-size", "13px")
    .style("box-shadow", "0px 2px 6px rgba(0,0,0,0.2)")
    .style("pointer-events", "none")
    .style("opacity", 0);

  // bars
  g.selectAll("rect")
    .data(dist)
    .enter()
    .append("rect")
    .attr("x", d => x(d.soLanMua))
    .attr("y", d => y(d.count))
    .attr("width", x.bandwidth())
    .attr("height", d => innerH - y(d.count))
    .attr("fill", "seagreen")
    .on("mouseover", (event, d) => {
      tooltip.transition().duration(200).style("opacity", 1);
      tooltip.html(`
        <div>Số lượt mua hàng: <b>${d.soLanMua}</b></div>
        <div>SL khách hàng: <b>${d.count}</b></div>
      `);
    })
    .on("mousemove", (event) => {
      tooltip
        .style("left", (event.pageX + 12) + "px")
        .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", () => {
      tooltip.transition().duration(200).style("opacity", 0);
    });

  // title
  svg.append("text")
    .attr("x", width / 2)
    .attr("y", margin.top / 2)
    .attr("text-anchor", "middle")
    .style("font-size", "18px")
    .style("font-weight", "600")
    .style("fill", "steelblue")
    .text("Phân phối lượt mua hàng");

  // Y label
  svg.append("text")
    .attr("x", -(height / 2))
    .attr("y", 15)
    .attr("transform", "rotate(-90)")
    .attr("text-anchor", "middle")
    .style("font-size", "12px")
    .text("Số khách hàng");

  // X label
  svg.append("text")
    .attr("x", width / 2)
    .attr("y", height - 5)
    .attr("text-anchor", "middle")
    .style("font-size", "12px")
    .text("Số lần mua");
}
// ================= End Chart 11 =====================
// ================= Chart 12 =====================
{
  const spendByCustomer = d3.rollup(
    data,
    v => d3.sum(v, d => +d["Thành tiền"]),
    d => d["Mã khách hàng"]
  );

  const arr = Array.from(spendByCustomer, ([customer, spend]) => ({ customer, spend }));

  // Binning 50,000
  const binSize = 50000;
  const maxSpend = d3.max(arr, d => d.spend) || 0;
  const thresholds = d3.range(0, maxSpend + binSize, binSize);

  const bins = d3.bin()
    .domain([0, maxSpend])
    .value(d => d.spend)
    .thresholds(thresholds)(arr);

  const dist = bins.map(b => ({
    label: `${b.x0}-${b.x1}`,
    x0: b.x0,
    x1: b.x1,
    count: b.length
  }));

  // Clear chart
  d3.select("#chart12").selectAll("*").remove();

  const margin = { top: 40, right: 20, bottom: 60, left: 70 };
  const width = 1100, height = 500;
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  const svg = d3.select("#chart12").append("svg")
    .attr("width", width)
    .attr("height", height);

  const g = svg.append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  // scales
  const x = d3.scaleBand()
    .domain(dist.map((d, i) => i)) // dùng index thay vì label
    .range([0, innerW])
    .padding(0.1);

  const y = d3.scaleLinear()
    .domain([0, d3.max(dist, d => d.count)])
    .nice()
    .range([innerH, 0]);

  // axes
  g.append("g")
    .attr("transform", `translate(0,${innerH})`)
    .call(d3.axisBottom(x).tickFormat(() => "")); // ẩn tick label

  g.append("g")
    .call(d3.axisLeft(y));

  // tooltip
  const tooltip = d3.select("#chart12")
    .append("div")
    .style("position", "absolute")
    .style("background", "white")
    .style("border", "1px solid #ccc")
    .style("border-radius", "6px")
    .style("padding", "6px 10px")
    .style("font-size", "13px")
    .style("box-shadow", "0px 2px 6px rgba(0,0,0,0.2)")
    .style("pointer-events", "none")
    .style("opacity", 0);

  // bars
  g.selectAll("rect")
    .data(dist)
    .enter()
    .append("rect")
    .attr("x", (d, i) => x(i))
    .attr("y", d => y(d.count))
    .attr("width", x.bandwidth())
    .attr("height", d => innerH - y(d.count))
    .attr("fill", "seagreen")
    .on("mouseover", (event, d) => {
      tooltip.transition().duration(200).style("opacity", 1);
      tooltip.html(`
        <div>Mức chi tiêu: <b>Từ ${d.x0} đến ${d.x1}</b></div>
        <div>SL khách hàng: <b>${d3.format(",")(d.count)}</b></div>
      `);
    })
    .on("mousemove", (event) => {
      tooltip
        .style("left", (event.pageX + 12) + "px")
        .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", () => {
      tooltip.transition().duration(200).style("opacity", 0);
    });

  // title
  svg.append("text")
    .attr("x", width / 2)
    .attr("y", margin.top / 2)
    .attr("text-anchor", "middle")
    .style("font-size", "18px")
    .style("font-weight", "600")
    .style("fill", "steelblue")
    .text("Phân phối Mức chi trả của Khách hàng");

  // Y label
  svg.append("text")
    .attr("x", -(height / 2))
    .attr("y", 15)
    .attr("transform", "rotate(-90)")
    .attr("text-anchor", "middle")
    .style("font-size", "12px")
    .text("Số khách hàng");
}


// ================= End Chart 10 =====================


  })
}
});
