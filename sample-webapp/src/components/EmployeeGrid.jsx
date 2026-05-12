import { DataGrid, useGridApiRef } from '@mui/x-data-grid';
import { Box, Button, Stack, Select, MenuItem, Chip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';

// 입사일 - 날짜 달력 편집 셀
const DateEditCell = (params) => (
  <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', px: 1 }}>
    <input
      type="date"
      value={params.value ?? ''}
      onChange={(e) =>
        params.api.setEditCellValue({ id: params.id, field: params.field, value: e.target.value })
      }
      style={{
        width: '100%',
        border: 'none',
        outline: 'none',
        fontSize: '14px',
        fontFamily: 'inherit',
        background: 'transparent',
        cursor: 'pointer',
      }}
    />
  </Box>
);

// 상태 - 셀렉트박스 편집 셀
const StatusEditCell = (params) => (
  <Select
    value={params.value ?? '재직'}
    onChange={(e) =>
      params.api.setEditCellValue({ id: params.id, field: params.field, value: e.target.value })
    }
    size="small"
    variant="standard"
    fullWidth
    disableUnderline
    sx={{ px: 1, fontSize: '14px' }}
  >
    <MenuItem value="재직">재직</MenuItem>
    <MenuItem value="휴직">휴직</MenuItem>
  </Select>
);

export default function EmployeeGrid({ rows, onRowUpdate, onAddRow, onDeleteRows, onSave, newRowIds }) {
  const apiRef = useGridApiRef();

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'name', headerName: '이름', width: 110, editable: true },
    { field: 'department', headerName: '부서', width: 130, editable: true },
    { field: 'position', headerName: '직책', width: 180, editable: true },
    {
      field: 'salary',
      headerName: '급여',
      width: 140,
      editable: true,
      type: 'number',
      valueFormatter: (value) =>
        value != null && value !== 0 ? `${Number(value).toLocaleString()}원` : '',
    },
    {
      field: 'joinDate',
      headerName: '입사일',
      width: 160,
      editable: true,
      renderEditCell: (params) => <DateEditCell {...params} />,
    },
    {
      field: 'status',
      headerName: '상태',
      width: 120,
      editable: true,
      renderCell: (params) => (
        <Chip
          label={params.value || '재직'}
          size="small"
          color={params.value === '재직' ? 'success' : 'warning'}
          variant="outlined"
        />
      ),
      renderEditCell: (params) => <StatusEditCell {...params} />,
    },
  ];

  const handleAddRow = () => {
    const newId = Date.now();
    onAddRow(newId);
    // 새 행의 첫 번째 셀을 편집 모드로 자동 진입
    setTimeout(() => {
      apiRef.current?.startCellEditMode({ id: newId, field: 'name' });
    }, 50);
  };

  const handleDeleteRows = (selectedIds) => {
    onDeleteRows(selectedIds);
  };

  return (
    <Box>
      {/* 그리드 내부 툴바 */}
      <Stack direction="row" spacing={1} mb={1} justifyContent="flex-end">
        <Button
          size="small"
          variant="outlined"
          color="error"
          startIcon={<DeleteIcon />}
          onClick={() => {
            // 선택된 행 ID는 DataGrid의 onRowSelectionModelChange로 관리
            // 부모에서 selected 상태를 받아야 하므로 외부 ref로 처리
            const selected = apiRef.current?.getSelectedRows();
            if (selected && selected.size > 0) {
              handleDeleteRows([...selected.keys()]);
            }
          }}
        >
          행 삭제
        </Button>
        <Button
          size="small"
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={handleAddRow}
        >
          행 추가
        </Button>
        <Button
          size="small"
          variant="contained"
          color="primary"
          startIcon={<SaveIcon />}
          onClick={onSave}
          disabled={newRowIds.size === 0}
        >
          저장{newRowIds.size > 0 ? ` (${newRowIds.size})` : ''}
        </Button>
      </Stack>

      <Box sx={{ height: 480, width: '100%' }}>
        <DataGrid
          apiRef={apiRef}
          rows={rows}
          columns={columns}
          pageSizeOptions={[5, 10, 25]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          checkboxSelection
          disableRowSelectionOnClick
          processRowUpdate={(newRow) => {
            onRowUpdate(newRow);
            return newRow;
          }}
          getRowClassName={(params) => (newRowIds.has(params.id) ? 'row-new' : '')}
          sx={{
            borderRadius: 2,
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: '#f5f5f5',
              fontWeight: 'bold',
            },
            '& .row-new': {
              backgroundColor: '#fff8e1',
            },
            '& .row-new:hover': {
              backgroundColor: '#fff3cd !important',
            },
            '& .row-new.Mui-selected': {
              backgroundColor: '#ffe082 !important',
            },
          }}
        />
      </Box>
    </Box>
  );
}
