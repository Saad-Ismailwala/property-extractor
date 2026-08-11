const ExcelJS = require("exceljs");

async function buildWorkbook(rows) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Listings");

  sheet.columns = [
    { header: "Title", key: "title", width: 30 },
    { header: "Price", key: "price", width: 16 },
    { header: "BHK", key: "bhk", width: 10 },
    { header: "Area", key: "area", width: 14 },
    { header: "Property Type", key: "propertyType", width: 16 },
    { header: "Transaction", key: "transactionType", width: 14 },
    { header: "Location", key: "location", width: 20 },
    { header: "Contact", key: "contact", width: 16 },
    { header: "Raw Text", key: "rawText", width: 60 },
  ];

  sheet.getRow(1).font = { bold: true };
  rows.forEach((row) => sheet.addRow(row));

  return workbook.xlsx.writeBuffer();
}

module.exports = { buildWorkbook };
