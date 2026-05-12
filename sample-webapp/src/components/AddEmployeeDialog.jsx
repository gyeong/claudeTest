import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, MenuItem, Stack,
} from '@mui/material';
import { useState } from 'react';

const DEPARTMENTS = ['개발팀', '디자인팀', '마케팅팀', '인사팀', '영업팀', '재무팀'];
const STATUSES = ['재직', '휴직'];

const defaultForm = {
  name: '', department: '', position: '', salary: '', joinDate: '', status: '재직',
};

export default function AddEmployeeDialog({ open, onClose, onAdd }) {
  const [form, setForm] = useState(defaultForm);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = '이름을 입력하세요';
    if (!form.department) newErrors.department = '부서를 선택하세요';
    if (!form.position.trim()) newErrors.position = '직책을 입력하세요';
    if (!form.salary || isNaN(form.salary)) newErrors.salary = '올바른 급여를 입력하세요';
    if (!form.joinDate) newErrors.joinDate = '입사일을 입력하세요';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onAdd({ ...form, salary: Number(form.salary) });
    setForm(defaultForm);
    setErrors({});
    onClose();
  };

  const handleClose = () => {
    setForm(defaultForm);
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>직원 추가</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField label="이름" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={!!errors.name} helperText={errors.name} fullWidth />
          <TextField label="부서" select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} error={!!errors.department} helperText={errors.department} fullWidth>
            {DEPARTMENTS.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
          </TextField>
          <TextField label="직책" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} error={!!errors.position} helperText={errors.position} fullWidth />
          <TextField label="급여 (원)" type="number" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} error={!!errors.salary} helperText={errors.salary} fullWidth />
          <TextField label="입사일" type="date" value={form.joinDate} onChange={(e) => setForm({ ...form, joinDate: e.target.value })} error={!!errors.joinDate} helperText={errors.joinDate} InputLabelProps={{ shrink: true }} fullWidth />
          <TextField label="상태" select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} fullWidth>
            {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>취소</Button>
        <Button onClick={handleSubmit} variant="contained">추가</Button>
      </DialogActions>
    </Dialog>
  );
}
