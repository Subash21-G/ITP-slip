export default function EmployeeList({ employees, onAdd, onEdit, onDelete, onGenerate }) {
  return (
    <div className="panel">
      <div className="panel-head">
        <h2>Employees</h2>
        <button className="btn" onClick={onAdd}>+ Add Employee</button>
      </div>
      {employees.length === 0 && <p className="empty">No employees yet. Add one to get started.</p>}
      <table className="list-table">
        <thead>
          <tr>
            <th>Code</th><th>Name</th><th>Designation</th><th>Department</th><th></th>
          </tr>
        </thead>
        <tbody>
          {employees.map((emp) => (
            <tr key={emp.id}>
              <td>{emp.empCode}</td>
              <td>{emp.name}</td>
              <td>{emp.designation}</td>
              <td><span className="badge">{emp.department}</span></td>
              <td className="row-actions">
                <button className="link" onClick={() => onGenerate(emp.id)}>Generate Slip</button>
                <button className="link" onClick={() => onEdit(emp.id)}>Edit</button>
                <button className="link danger" onClick={() => onDelete(emp.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
