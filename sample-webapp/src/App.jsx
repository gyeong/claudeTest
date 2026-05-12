import { useState, useRef } from 'react';
import {
  AppBar, Toolbar, Typography, Box, Button, Stack,
  Snackbar, Alert, Container, Paper,
} from '@mui/material';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import FileUploadIcon from '@mui/icons-material/FileUpload';

import EmployeeGrid from './components/EmployeeGrid';
import { initialEmployees } from './data/employees';
import { downloadExcel, uploadExcel } from './utils/excelUtils';

export default function App() {
  const [rows, setRows] = useState(initialEmployees);
  const [newRowIds, setNewRowIds] = useState(new Set());
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const fileInputRef = useRef(null);

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  // 셀 인라인 편집 후 행 업데이트
  const handleRowUpdate = (updatedRow) => {
    setRows((prev) => prev.map((r) => (r.id === updatedRow.id ? updatedRow : r)));
  };

  // 행 추가 — 빈 행을 그리드 맨 위에 삽입
  const handleAddRow = (newId) => {
    const newRow = { id: newId, name: '', department: '', position: '', salary: 0, joinDate: '', status: '재직' };
    setRows((prev) => [newRow, ...prev]);
    setNewRowIds((prev) => new Set([...prev, newId]));
  };

  // 행 삭제 — 선택된 행 제거
  const handleDeleteRows = (selectedIds) => {
    if (selectedIds.length === 0) return;
    setRows((prev) => prev.filter((r) => !selectedIds.includes(r.id)));
    setNewRowIds((prev) => {
      const next = new Set(prev);
      selectedIds.forEach((id) => next.delete(id));
      return next;
    });
    showSnackbar(`${selectedIds.length}건이 삭제되었습니다.`, 'info');
  };

  // 저장 — 새 행 확정 (이름 필수 검증)
  const handleSave = () => {
    const unsavedRows = rows.filter((r) => newRowIds.has(r.id));
    const invalid = unsavedRows.filter((r) => !r.name?.trim());
    if (invalid.length > 0) {
      showSnackbar('이름이 비어있는 행이 있습니다. 확인해주세요.', 'error');
      return;
    }
    const count = newRowIds.size;
    setNewRowIds(new Set());
    showSnackbar(`${count}건이 저장되었습니다.`);
  };

  // 엑셀 다운로드
  const handleDownload = () => {
    downloadExcel(rows);
    showSnackbar('엑셀 파일이 다운로드되었습니다.');
  };

  // 엑셀 업로드
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await uploadExcel(file);
      if (data.length === 0) throw new Error('데이터가 없습니다.');
      setRows(data);
      setNewRowIds(new Set());
      showSnackbar(`${data.length}건의 데이터를 불러왔습니다.`);
    } catch (err) {
      showSnackbar(err.message, 'error');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      {/* 상단 앱바 */}
      <AppBar position="static" elevation={0} sx={{ backgroundColor: '#1976d2' }}>
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <PeopleAltIcon />
            <Typography variant="h6" fontWeight="bold">
              직원 관리 시스템
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<FileUploadIcon />}
              onClick={() => fileInputRef.current?.click()}
              sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.5)', '&:hover': { borderColor: 'white' } }}
            >
              엑셀 업로드
            </Button>
            <Button
              variant="outlined"
              size="small"
              startIcon={<FileDownloadIcon />}
              onClick={handleDownload}
              sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.5)', '&:hover': { borderColor: 'white' } }}
            >
              엑셀 다운로드
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* 요약 카드 */}
        <Stack direction="row" spacing={2} mb={3}>
          {[
            { label: '전체 직원', value: rows.length, color: '#1976d2' },
            { label: '재직 중', value: rows.filter((r) => r.status === '재직').length, color: '#2e7d32' },
            { label: '휴직 중', value: rows.filter((r) => r.status === '휴직').length, color: '#ed6c02' },
          ].map((item) => (
            <Paper key={item.label} sx={{ px: 3, py: 2, flex: 1, borderTop: `4px solid ${item.color}` }}>
              <Typography variant="body2" color="text.secondary">{item.label}</Typography>
              <Typography variant="h4" fontWeight="bold" color={item.color}>{item.value}</Typography>
            </Paper>
          ))}
        </Stack>

        {/* 메인 그리드 영역 */}
        <Paper sx={{ p: 3, borderRadius: 2 }}>
          <Typography variant="h6" fontWeight="bold" mb={2}>직원 목록</Typography>
          <EmployeeGrid
            rows={rows}
            onRowUpdate={handleRowUpdate}
            onAddRow={handleAddRow}
            onDeleteRows={handleDeleteRows}
            onSave={handleSave}
            newRowIds={newRowIds}
          />
        </Paper>
      </Container>

      {/* 숨겨진 파일 입력 */}
      <input
        type="file"
        accept=".xlsx,.xls"
        ref={fileInputRef}
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      {/* 스낵바 알림 */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} variant="filled" onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
