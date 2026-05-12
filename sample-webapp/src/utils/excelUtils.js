import * as XLSX from 'xlsx';

const COLUMN_MAP = {
  '아이디': 'id',
  '이름': 'name',
  '부서': 'department',
  '직책': 'position',
  '급여': 'salary',
  '입사일': 'joinDate',
  '상태': 'status',
};

const COLUMN_MAP_REVERSE = {
  id: '아이디',
  name: '이름',
  department: '부서',
  position: '직책',
  salary: '급여',
  joinDate: '입사일',
  status: '상태',
};

export function downloadExcel(rows) {
  const data = rows.map((row) =>
    Object.fromEntries(
      Object.entries(COLUMN_MAP_REVERSE).map(([key, label]) => [label, row[key]])
    )
  );

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '직원목록');

  // 컬럼 너비 설정
  worksheet['!cols'] = [
    { wch: 8 },
    { wch: 12 },
    { wch: 12 },
    { wch: 20 },
    { wch: 12 },
    { wch: 14 },
    { wch: 8 },
  ];

  XLSX.writeFile(workbook, '직원목록.xlsx');
}

export function uploadExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        const mapped = jsonData.map((row, index) => {
          const entry = { id: index + 1 };
          Object.entries(COLUMN_MAP).forEach(([label, key]) => {
            if (row[label] !== undefined) {
              entry[key] = key === 'salary' ? Number(row[label]) : String(row[label]);
            }
          });
          return entry;
        });

        resolve(mapped);
      } catch (err) {
        reject(new Error('엑셀 파일 파싱 중 오류가 발생했습니다.'));
      }
    };
    reader.onerror = () => reject(new Error('파일을 읽을 수 없습니다.'));
    reader.readAsArrayBuffer(file);
  });
}
