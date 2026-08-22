const ExcelJS = require("exceljs");

async function buildWorkbook(rows) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Listings");

  sheet.columns = [
    { header: "Source File", key: "sourceFile", width: 20 },
    { header: "Title", key: "title", width: 28 },
    { header: "Price", key: "price", width: 14 },
    { header: "BHK", key: "bhk", width: 8 },
    { header: "Bathrooms", key: "bathrooms", width: 10 },
    { header: "Area", key: "area", width: 12 },
    { header: "Property Type", key: "propertyType", width: 18 },
    { header: "Transaction", key: "transactionType", width: 14 },
    { header: "Location", key: "location", width: 22 },
    { header: "Contact", key: "contact", width: 15 },
    { header: "Agent", key: "agent", width: 16 },
    { header: "Confidence", key: "confidence", width: 11 },
    { header: "Needs Review", key: "needsReview", width: 13 },
    { header: "Raw Text", key: "rawText", width: 50 },
  ];

  sheet.getRow(1).font = { bold: true };

  rows.forEach((row) => {
    const excelRow = sheet.addRow({
      ...row,
      needsReview: row.needsReview ? "YES" : "",
    });
    if (row.needsReview) {
      excelRow.eachCell((cell) => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFFCE8B2" },
        };
      });
    }
  });

  return workbook.xlsx.writeBuffer();
}

module.exports = { buildWorkbook };
