

// routes/role.routes.js
const express = require('express');
const router = express.Router();
const {
  createRole,
  getAllRoles,
  getRoleById,
  updateRole,
  deleteRole,
  getEmployeesByRole
} = require('../controller/role.controller');

// ✅ CREATE
router.post('/create', createRole);

// ✅ READ
router.get('/all', getAllRoles);
router.get('/:id', getRoleById);
router.get('/:roleId/employees', getEmployeesByRole);

// ✅ UPDATE
router.put('/update/:id', updateRole);

// ✅ DELETE
router.delete('/delete/:id', deleteRole);
// role.routes.js में

module.exports = router;