import { useEffect, useMemo, useState } from "react";
import "./App.css";
import {
  getTeachers,
  createTeacher,
  getTeacherPositions,
  createTeacherPosition,
} from "./services/api.js";

const emptyTeacherForm = {
  name: "",
  email: "",
  phoneNumber: "",
  address: "",
  identity: "",
  dob: "",
  startDate: "",
  teacherPositionId: "",
  degrees: [],
};

const emptyPositionForm = {
  name: "",
  code: "",
  des: "",
  isActive: true,
};

function App() {
  const [activePage, setActivePage] = useState("teachers");

  const [teachers, setTeachers] = useState([]);
  const [teacherPositions, setTeacherPositions] = useState([]);

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    pageSize: 10,
  });

  const [searchText, setSearchText] = useState("");
  const [showTeacherDrawer, setShowTeacherDrawer] = useState(false);
  const [showPositionDrawer, setShowPositionDrawer] = useState(false);

  const [teacherForm, setTeacherForm] = useState(emptyTeacherForm);
  const [positionForm, setPositionForm] = useState(emptyPositionForm);

  const [loading, setLoading] = useState(false);

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const result = await getTeachers(page, limit);
      setTeachers(result.data || []);
      setPagination(result.pagination || {});
    } catch (error) {
      alert("Lỗi khi lấy danh sách giáo viên");
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeacherPositions = async () => {
    try {
      const result = await getTeacherPositions();
      setTeacherPositions(result.data || []);
    } catch (error) {
      alert("Lỗi khi lấy danh sách vị trí công tác");
      console.log(error);
    }
  };

  useEffect(() => {
    fetchTeacherPositions();
  }, []);

  useEffect(() => {
    fetchTeachers();
  }, [page, limit]);

  const filteredTeachers = useMemo(() => {
    const keyword = searchText.trim().toLowerCase();

    if (!keyword) return teachers;

    return teachers.filter((teacher) => {
      return (
        teacher.name?.toLowerCase().includes(keyword) ||
        teacher.email?.toLowerCase().includes(keyword) ||
        teacher.phoneNumber?.toLowerCase().includes(keyword) ||
        teacher.code?.toLowerCase().includes(keyword)
      );
    });
  }, [teachers, searchText]);

  const handleTeacherChange = (e) => {
    const { name, value } = e.target;
    setTeacherForm({
      ...teacherForm,
      [name]: value,
    });
  }; const handleAddDegree = () => {
    setTeacherForm({
      ...teacherForm,
      degrees: [
        ...teacherForm.degrees,
        {
          type: "Bachelor",
          school: "",
          major: "",
          year: "",
          isGraduated: true,
        },
      ],
    });
  };

  const handleDegreeChange = (index, field, value) => {
    const newDegrees = [...teacherForm.degrees];

    newDegrees[index] = {
      ...newDegrees[index],
      [field]: value,
    };

    setTeacherForm({
      ...teacherForm,
      degrees: newDegrees,
    });
  };

  const handleRemoveDegree = (index) => {
    const newDegrees = teacherForm.degrees.filter((_, i) => i !== index);

    setTeacherForm({
      ...teacherForm,
      degrees: newDegrees,
    });
  };

  const handlePositionChange = (e) => {
    const { name, value } = e.target;
    setPositionForm({
      ...positionForm,
      [name]: value,
    });
  };

  const handleCreateTeacher = async (e) => {
    e.preventDefault();

    if (!teacherForm.name || !teacherForm.email) {
      alert("Vui lòng nhập họ tên và email giáo viên");
      return;
    }

    try {
      const payload = {
        name: teacherForm.name,
        email: teacherForm.email,
        phoneNumber: teacherForm.phoneNumber,
        address: teacherForm.address,
        identity: teacherForm.identity,
        dob: teacherForm.dob,
        isActive: true,
        startDate: teacherForm.startDate,
        endDate: null,
        teacherPositionsId: teacherForm.teacherPositionId
          ? [teacherForm.teacherPositionId]
          : [],
        degrees: teacherForm.degrees.map((degree) => ({
          type: degree.type,
          school: degree.school,
          major: degree.major,
          year: Number(degree.year),
          isGraduated: degree.isGraduated,
        })),
      };

      await createTeacher(payload);

      alert("Tạo giáo viên thành công");
      setTeacherForm(emptyTeacherForm);
      setShowTeacherDrawer(false);
      fetchTeachers();
    } catch (error) {
      alert(error.response?.data?.message || "Lỗi khi tạo giáo viên");
      console.log(error);
    }
  };

  const handleCreatePosition = async (e) => {
    e.preventDefault();

    if (!positionForm.name || !positionForm.code) {
      alert("Vui lòng nhập mã và tên vị trí công tác");
      return;
    }

    try {
      await createTeacherPosition(positionForm);

      alert("Tạo vị trí công tác thành công");
      setPositionForm(emptyPositionForm);
      setShowPositionDrawer(false);

      // Quan trọng: cập nhật lại danh sách vị trí công tác
      // Sau đó khi tạo giáo viên, select vị trí sẽ có dữ liệu mới.
      await fetchTeacherPositions();
    } catch (error) {
      alert(error.response?.data?.message || "Lỗi khi tạo vị trí công tác");
      console.log(error);
    }
  };

 const degreeLabel = (type) => {
  if (type === "College") return "Cao đẳng";
  if (type === "Bachelor") return "Cử nhân";
  if (type === "Engineer") return "Kĩ sư";
  if (type === "Master") return "Thạc sĩ";
  if (type === "Doctor") return "Tiến sĩ";
  if (type === "Professor") return "Giáo sư";
  return type || "N/A";
};

  const renderDegree = (degrees) => {
    if (!degrees || degrees.length === 0) {
      return (
        <>
          <div>Bậc: N/A</div>
          <div>Chuyên ngành: N/A</div>
        </>
      );
    }

    const degree = degrees[0];

    return (
      <>
        <div>Bậc: {degreeLabel(degree.type)}</div>
        <div>Chuyên ngành: {degree.major || "N/A"}</div>
      </>
    );
  };

  const renderPositions = (positions) => {
    if (!positions || positions.length === 0) return "N/A";
    return positions.map((item) => item.name).join(", ");
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo-row">
          <div className="logo-icon">📚</div>
          <h2>School System</h2>
        </div>

        <div className="menu-item">▣ Thống kê</div>
        <div className="menu-item">▣ Lớp học</div>
        <div className="menu-item">▣ Học sinh</div>

        <button
          className={activePage === "teachers" ? "menu active" : "menu"}
          onClick={() => setActivePage("teachers")}
        >
          👨‍🏫 Giáo viên
        </button>

        <div className="menu-title">▣ Dữ liệu</div>

        <button
          className={activePage === "positions" ? "submenu active" : "submenu"}
          onClick={() => setActivePage("positions")}
        >
          Vị trí công tác
        </button>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topbar-left">
            <span className="date">16/10/2024 11:23:20</span>
            <span>Hệ thống tạo bởi</span>
          </div>

          <div className="admin">
            <div className="admin-avatar">👤</div>
            <div>
              <strong>Admin</strong>
              <div className="admin-badge">ADMIN</div>
            </div>
          </div>
        </header>

        {activePage === "teachers" && (
          <section className="content">
            <div className="breadcrumb">Giáo viên</div>

            <div className="table-card">
              <div className="toolbar">
                <input
                  className="search-input"
                  placeholder="Tìm kiếm thông tin"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />

                <button onClick={fetchTeachers}>⟳ Tải lại</button>

                <button
                  className="small-primary"
                  onClick={() => setShowTeacherDrawer(true)}
                >
                  + Tạo mới
                </button>
              </div>

              {loading ? (
                <p className="loading">Đang tải dữ liệu...</p>
              ) : (
                <table className="data-table teachers-table">
                  <thead>
                    <tr>
                      <th>Mã</th>
                      <th>Giáo viên</th>
                      <th>Trình độ cao nhất</th>
                      <th>Bộ môn</th>
                      <th>TT Công tác</th>
                      <th>Địa chỉ</th>
                      <th>Trạng thái</th>
                      <th>Hành động</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredTeachers.map((teacher) => (
                      <tr key={teacher._id}>
                        <td className="code-cell">{teacher.code}</td>

                        <td>
                          <div className="teacher-info">
                            <div className="avatar">👩‍🏫</div>
                            <div>
                              <strong>{teacher.name}</strong>
                              <div>{teacher.email}</div>
                              <div>{teacher.phoneNumber}</div>
                            </div>
                          </div>
                        </td>

                        <td>{renderDegree(teacher.degrees)}</td>

                        <td className="muted">N/A</td>

                        <td>{renderPositions(teacher.teacherPositions)}</td>

                        <td>{teacher.address}</td>

                        <td>
                          <span className="badge green">
                            {teacher.isActive ? "Đang công tác" : "Ngừng công tác"}
                          </span>
                        </td>

                        <td className="action-cell">
                          <button className="detail-btn">👁 Chi tiết</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              <div className="pagination">
                <span>Tổng: {pagination.totalItems || 0}</span>

                <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
                  ‹
                </button>

                <span className="page-number">{page}</span>

                <button
                  disabled={page >= (pagination.totalPages || 1)}
                  onClick={() => setPage(page + 1)}
                >
                  ›
                </button>

                <select
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage(1);
                  }}
                >
                  <option value={5}>5 / trang</option>
                  <option value={10}>10 / trang</option>
                  <option value={20}>20 / trang</option>
                </select>
              </div>
            </div>
          </section>
        )}

        {activePage === "positions" && (
          <section className="content">
            <div className="breadcrumb">
              <span>Dữ liệu</span> / <span>Vị trí công tác</span>
            </div>

            <div className="table-card">
              <div className="toolbar">
                <button
                  className="small-primary"
                  onClick={() => setShowPositionDrawer(true)}
                >
                  + Tạo
                </button>

                <button onClick={fetchTeacherPositions}>⟳ Làm mới</button>
              </div>

              <table className="data-table position-table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Mã</th>
                    <th>Tên</th>
                    <th>Trạng thái</th>
                    <th>Mô tả</th>
                    <th></th>
                  </tr>
                </thead>

                <tbody>
                  {teacherPositions.map((position, index) => (
                    <tr key={position._id}>
                      <td>{index + 1}</td>
                      <td>{position.code}</td>
                      <td>{position.name}</td>
                      <td>
                        <span className="badge green">Hoạt động</span>
                      </td>
                      <td>{position.des}</td>
                      <td className="action-cell">
                        <button className="icon-btn">⚙</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {showPositionDrawer && (
        <div className="drawer-mask">
          <div className="drawer position-drawer">
            <div className="drawer-header">
              <button
                className="close-btn"
                onClick={() => setShowPositionDrawer(false)}
              >
                ×
              </button>
              <h3>Vị trí công tác</h3>
            </div>

            <form className="drawer-form" onSubmit={handleCreatePosition}>
              <label>
                <span>* Mã</span>
                <input
                  name="code"
                  value={positionForm.code}
                  onChange={handlePositionChange}
                  placeholder="Nhập mã vị trí"
                />
              </label>

              <label>
                <span>* Tên</span>
                <input
                  name="name"
                  value={positionForm.name}
                  onChange={handlePositionChange}
                  placeholder="Nhập tên vị trí"
                />
              </label>

              <label>
                <span>* Mô tả</span>
                <textarea
                  name="des"
                  value={positionForm.des}
                  onChange={handlePositionChange}
                  placeholder="Nhập mô tả"
                />
              </label>

              <label>
                <span>* Trạng thái</span>
                <select
                  name="isActive"
                  value={positionForm.isActive ? "true" : "false"}
                  onChange={(e) =>
                    setPositionForm({
                      ...positionForm,
                      isActive: e.target.value === "true",
                    })
                  }
                >
                  <option value="true">Hoạt động</option>
                  <option value="false">Ngừng hoạt động</option>
                </select>
              </label>

              <div className="drawer-actions">
                <button type="submit">💾 Lưu</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showTeacherDrawer && (
        <div className="drawer-mask">
          <div className="drawer teacher-drawer">
            <div className="drawer-header">
              <button
                className="close-btn"
                onClick={() => setShowTeacherDrawer(false)}
              >
                ×
              </button>
              <h3>Tạo thông tin giáo viên</h3>
            </div>

            <form className="teacher-create-layout" onSubmit={handleCreateTeacher}>
              <div className="teacher-left">
                <div className="big-avatar">👨‍🏫</div>
                <button type="button" className="upload-box">
                  Upload file
                  <br />
                  Chọn ảnh
                </button>
              </div>

              <div className="teacher-right">
                <div className="section-title">
                  <span>Thông tin cá nhân</span>
                </div>

                <div className="form-grid-two">
                  <label>
                    <span>* Họ và tên</span>
                    <input
                      name="name"
                      value={teacherForm.name}
                      onChange={handleTeacherChange}
                      placeholder="VD: Nguyễn Văn A"
                    />
                  </label>

                  <label>
                    <span>* Ngày sinh</span>
                    <input
                      type="date"
                      name="dob"
                      value={teacherForm.dob}
                      onChange={handleTeacherChange}
                    />
                  </label>

                  <label>
                    <span>* Số điện thoại</span>
                    <input
                      name="phoneNumber"
                      value={teacherForm.phoneNumber}
                      onChange={handleTeacherChange}
                      placeholder="Nhập số điện thoại"
                    />
                  </label>

                  <label>
                    <span>* Email</span>
                    <input
                      name="email"
                      value={teacherForm.email}
                      onChange={handleTeacherChange}
                      placeholder="example@school.edu.vn"
                    />
                  </label>

                  <label>
                    <span>* Số CCCD</span>
                    <input
                      name="identity"
                      value={teacherForm.identity}
                      onChange={handleTeacherChange}
                      placeholder="Nhập số CCCD"
                    />
                  </label>

                  <label>
                    <span>* Địa chỉ</span>
                    <input
                      name="address"
                      value={teacherForm.address}
                      onChange={handleTeacherChange}
                      placeholder="Địa chỉ thường trú"
                    />
                  </label>
                </div>

                <div className="section-title">
                  <span>Thông tin công tác</span>
                </div>

                <label className="full-label">
                  <span>* Vị trí công tác</span>
                  <select
                    name="teacherPositionId"
                    value={teacherForm.teacherPositionId}
                    onChange={handleTeacherChange}
                  >
                    <option value="">Chọn các vị trí công tác</option>
                    {teacherPositions.map((position) => (
                      <option key={position._id} value={position._id}>
                        {position.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="full-label">
                  <span>Ngày bắt đầu</span>
                  <input
                    type="date"
                    name="startDate"
                    value={teacherForm.startDate}
                    onChange={handleTeacherChange}
                  />
                </label>

                <div className="section-title degree-title">
                  <span>Học vị</span>

                  <button type="button" className="add-degree-btn" onClick={handleAddDegree}>
                    + Thêm
                  </button>
                </div>

                <div className="degree-table">
                  <div className="degree-head">
                    <div>Bậc</div>
                    <div>Trường</div>
                    <div>Chuyên ngành</div>
                    <div>Trạng thái</div>
                    <div>Tốt nghiệp</div>
                    <div></div>
                  </div>

                  {teacherForm.degrees.length === 0 ? (
                    <div className="degree-empty">
                      <div className="empty-icon">▱</div>
                      <p>Trống</p>
                    </div>
                  ) : (
                    teacherForm.degrees.map((degree, index) => (
                      <div className="degree-row" key={index}>
                        <select
                          value={degree.type}
                          onChange={(e) => handleDegreeChange(index, "type", e.target.value)}
                        >
                          <option value="College">Cao đẳng</option>
                          <option value="Bachelor">Cử nhân</option>
                          <option value="Engineer">Kĩ sư</option>
                          <option value="Master">Thạc sĩ</option>
                          <option value="Doctor">Tiến sĩ</option>
                          <option value="Professor">Giáo sư</option>
                        </select>

                        <input
                          value={degree.school}
                          onChange={(e) => handleDegreeChange(index, "school", e.target.value)}
                          placeholder="Tên trường"
                        />

                        <input
                          value={degree.major}
                          onChange={(e) => handleDegreeChange(index, "major", e.target.value)}
                          placeholder="Chuyên ngành"
                        />

                        <label className="degree-checkbox">
                          <input
                            type="checkbox"
                            checked={degree.isGraduated}
                            onChange={(e) =>
                              handleDegreeChange(index, "isGraduated", e.target.checked)
                            }
                          />
                          Hoàn thành
                        </label>

                        <input
                          type="number"
                          value={degree.year}
                          onChange={(e) => handleDegreeChange(index, "year", e.target.value)}
                          placeholder="2024"
                        />

                        <button
                          type="button"
                          className="remove-degree-btn"
                          onClick={() => handleRemoveDegree(index)}
                        >
                          🗑
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="drawer-actions">
                  <button type="submit">💾 Lưu</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;