import { useState } from "react";
import { Col, Row, Space, Button } from "antd";
import MyDatePicker from "../../Components/MyDatePicker";
import MyDataTable from "../../Components/MyDataTable";
import { CommonIcons } from "../../Components/TableActions.jsx/TableActions";
import { downloadCSV } from "../../Components/exportToCSV";
import { toast } from "react-toastify";
import { imsAxios } from "../../axiosInterceptor";

const Vr01 = () => {
  document.title = "All RM Transaction";
  const [searchInput, setSearchInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);


  const downloadCol = () => {
    downloadCSV(rows, columns, "VR01 Report");
  };
  const getRows = async () => {
    try {
      setLoading("fetch");
      const response = await imsAxios.post("/vr01/partTransaction", {
        date: searchInput,
      });
      const { data } = response;
      console.log(data);
      if (data.code === 200) {
        const arr = data.response.data.map((row, index) => ({
          id: index + 1,
          date: row.date,
          part: row.part,
          part_code: row.part_code,
          type: row.type,
          qty: row.qty,
          hsn: row.hsn,
          txn_id: row.txn_id,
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
    headerName: "Date",
    Width: 200,
    field: "date",
  },
  {
    headerName: "Part",
    width: 130,
    field: "part",
  },
  {
    headerName: "Part Code",
    width: 250,
    field: "part_code",
  },
  {
    headerName: "Type",
    width: 200,
    field: "type",
  },
  {
    headerName: "Quantity",
    width: 150,
    field: "qty",
  },
  {
    headerName: "HSN",
    width: 150,
    field: "hsn",
  },
  {
    headerName: "Transaction Id",
    width: 150,
    field: "txn_id",
  },
];

export default Vr01;
