import { useState } from "react";
import { Col, Row, Space, Button } from "antd";
import MyDatePicker from "../../Components/MyDatePicker";
import MyDataTable from "../../Components/MyDataTable";
import { CommonIcons } from "../../Components/TableActions.jsx/TableActions";
import { downloadCSV } from "../../Components/exportToCSV";
import { toast } from "react-toastify";
import { imsAxios } from "../../axiosInterceptor";

const Vr02 = () => {
  document.title = "RM Stock";
  const [searchInput, setSearchInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);


  const downloadCol = () => {
    downloadCSV(rows, columns, "VR02 Report");
  };


  const getRows = async () => {
    try {
      setLoading("fetch");
      const response = await imsAxios.post("/vr02", {
        date: searchInput,
      });
      const { data } = response;
      console.log(data);
      if (data.code === 200) {
        const arr = data.response.data.map((row, index) => ({
          id: index + 1,
          date: row.date,
          part: row.part_name,
          part_code: row.part_code,
          inward: row.inward,
          outward: row.outward,
          opening: row.opening,
          closing: row.closing,
          closingDate: row.closingDate,
        }));
        setRows(arr);
      } else {
        toast.error(data.message.msg);
        setRows([]);
      }
    } catch (error) {
      console.log("some error occured while fetching rows", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div style={{ height: "90%" }}>
        <Row style={{ padding: 5, paddingTop: 0 }} justify="space-between">
          <Col>
            <Space>
              <div style={{ paddingBottom: "10px" }}>
                <Space>
                  <div style={{ width: 250 }}>
                    <MyDatePicker setDateRange={setSearchInput} />
                  </div>

                  <Button
                    onClick={getRows}
                    loading={loading === "fetch"}
                    type="primary"
                  >
                    Fetch
                  </Button>
                </Space>
              </div>
            </Space>
          </Col>
          <CommonIcons
            action="downloadButton"
            onClick={downloadCol}
            type="primary"
          />
        </Row>
        <div style={{ height: "95%", paddingRight: 5, paddingLeft: 5 }}>
          <MyDataTable
            loading={loading === "fetch"}
            data={rows}
            columns={columns}
          />
        </div>
      </div>
    </>
  );
};

// id: index + 1,
//         date: row.date,
//         requiredQty: row.ord_qty,
//         sku: row.sku_name,
//         product: row.sku_code,
//         transactionId:
const columns = [
  {
    headerName: "#",
    width: 30,
    field: "id",
  },
  {
    headerName: "Part Name",
    minWidth: 400,
    flex: 1,
    field: "part",
  },
  {
    headerName: "Part Code",
    width: 200,
    field: "part_code",
  },
  {
    headerName: "Opening",
    width: 150,
    field: "opening",
  },
  {
    headerName: "Inward",
    width: 200,
    field: "inward",
  },
  {
    headerName: "Outward",
    width: 150,
    field: "outward",
  },

  {
    headerName: "Closing",
    width: 150,
    field: "closing",
  },
  {
    headerName: "Closing Date Until",
    width: 200,
    field: "closingDate",
  },
];

export default Vr02;
