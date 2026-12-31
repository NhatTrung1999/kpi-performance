/** Bỏ dấu tiếng Việt và viết thường, để tìm kiếm không cần gõ dấu: "Đề Xuất" → "de xuat". */
export const foldText = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
