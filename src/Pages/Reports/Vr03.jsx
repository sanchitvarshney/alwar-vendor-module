import { useState } from "react";
import { Col,Row, Space, Button } from "antd";
import MySelect from "../../Components/MySelect";
import MyDatePicker from "../../Components/MyDatePicker";
import MyDataTable from "../../Components/MyDataTable";
import { CommonIcons } from "../../Components/TableActions.jsx/TableActions";
import { downloadCSV } from "../../Components/exportToCSV";
import { toast } from "react-toastify";

import { imsAxios } from "../../axiosInterceptor";

const Vr03 = () => {
  document.title = "RM Consumption";
  const [wise, setWise] = useState("create_date");

  const [searchInput, setSearchInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);


  const downloadCol = () => {
    downloadCSV(rows, columns, "VR01 Report");
  };
  const options = [{ text: "Created Date", value: "create_date" }];
  const getRows = async () => {
    try {
      setLoading("fetch");
      const response = await imsAxios.post("/vr03", {
        wise: "create_date",
        data: searchInput,
      });
      const { data } = response;
      if (data.code === 200) {
        const arr = data.data.map((row, index) => ({
          id: index + 1,
          ...row,
          consumedProduct: row.consumedProduct?.text
            ? row.consumedProduct?.text
            : row.consumedProduct,
        }));
        console.log("arr", arr);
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
                    <MySelect
                      options={options}
                      value={wise}
                      onChange={(value) => setWise(value)}
                    />
                  </div>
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
// {
//         "part_no": "P3741",
//         "part_name": "Battery 3.7V, 2000mah without BMS",
//         "unit": "Pcs",
//         "qty": "10",
//         "hsn": "--",
//         "doc_ref": "JW/23-24/0065",
//         "doc_date": "--",
//         "create_dt": "21-12-2023 11:03:40",
//         "create_by": "user_name",
//     }

const columns = [
  {
    headerName: "#",
    width: "50",
    field: "id",
  },
  {
    headerName: "Part Code",
    width: "100",
    field: "part_no",
  },
  {
    headerName: "Part Name",
    width: "350",
    field: "part_name",
  },
  {
    headerName: "Qty",
    width: "100",
    field: "qty",
  },
  {
    headerName: "Unit",
    width: "50",
    field: "unit",
  },
  {
    headerName: "Product",
    width: "350",
    field: "consumedProduct",
  },
  {
    headerName: "Product Qty",
    width: "80",
    field: "consumedQty",
  },
  {
    headerName: "Type",
    width: "100",
    field: "type",
  },
  {
    headerName: "HSN",
    width: "100",
    field: "hsn",
  },
  {
    headerName: "Document Ref.",
    flex: 1,
    field: "doc_ref",
  },
  {
    headerName: "Document Date",
    flex: 1,
    field: "doc_date",
  },
  {
    headerName: "Created date",
    flex: 1,
    field: "create_dt",
  },
  {
    headerName: "Create By",
    flex: 1,
    field: "create_by",
  },
  {
    headerName: "Remark",
    flex: 1,
    field: "remark",
  },
];

export default Vr03;
