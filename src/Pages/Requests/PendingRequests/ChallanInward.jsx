import { useEffect, useState } from "react";
import {
  Button,
  Card,
  Col,
  Drawer,
  Input,
  Row,
  Skeleton,
  Space,
  Typography,
} from "antd";
import FormTable from "../../../Components/FormTable";
import MySelect from "../../../Components/MySelect";
import { CommonIcons } from "../../../Components/TableActions.jsx/TableActions";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { imsAxios } from "../../../axiosInterceptor";

function ChallanInward({ challanInward, setChallanInward, getRows }) {
  const [rows, setRows] = useState([]);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(false);
  const { locations: locationOptions } = useSelector((state) => state.login);
  // console.log("challanInward", challanInward);
  // console.log("getRows", getRows);
  const columns = [
    {
      headerName: "",
      width: 50,
      renderCell: ({ row }) =>
        rows.indexOf(row) >= 1 && (
          <CommonIcons
            action="removeRow"
            disabled
            onClick={() => removeRows(row?.id)}
          />
        ),
    },

    {
      headerName: "Part Code",
      width: 80,
      renderCell: ({ row }) => (
        <Typography.Text
          style={{ fontSize: window.innerWidth > 1600 ? "0.9rem" : "0.7rem" }}
        >
          {row.partNo}
        </Typography.Text>
      ),
    },
    {
      headerName: "Part Name",
      width: 200,
      renderCell: ({ row }) => (
        <Typography.Text
          style={{ fontSize: window.innerWidth > 1600 ? "0.9rem" : "0.7rem" }}
        >
          {row.partName}
        </Typography.Text>
      ),
    },

    {
      headerName: "Total Qty",
      width: 100,
      renderCell: ({ row }) => (
        <Input
          disabled
          value={row.jwQty}
          suffix={"" + row.uom}
          onChange={(e) => inputHandler("jwQty", e.target.value, row.id)}
        />
      ),
    },

    {
      headerName: "Available Qty",
      width: 100,
      renderCell: ({ row }) => (
        <Input
          disabled
          value={row.maxQty}
          suffix={"" + row.uom}
          onChange={(e) => inputHandler("maxQty", e.target.value, row.id)}
        />
      ),
    },
    {
      headerName: "Required Qty",
      width: 100,
      renderCell: ({ row }) => (
        <Input
          value={row.inpQty}
          suffix={"" + row.uom}
          onChange={(e) => inputHandler("inpQty", e.target.value, row.id)}
        />
      ),
    },
    {
      headerName: "Rate",
      width: 100,
      renderCell: ({ row }) => (
        <Input
          value={row.jwRate}
          onChange={(e) => inputHandler("jwRate", e.target.value, row.id)}
        />
      ),
    },
    {
      headerName: "Value",
      width: 100,
      renderCell: ({ row }) => (
        <Input value={Number(row.jwValue).toFixed(2)} disabled={true} />
      ),
    },
    {
      headerName: "Drop Location",
      width: 100,
      renderCell: ({ row }) => (
        <MySelect
          labelInValue
          // options={locationOptions}
          value={locationOptions[0].text}
          onChange={(value) => inputHandler("location", value, row.id)}
        />
      ),
    },
    {
      headerName: "HSN",
      width: 100,
      renderCell: ({ row }) => (
        <Input
          value={row.hsn}
          onChange={(e) => inputHandler("hsn", e.target.value, row.id)}
        />
      ),
    },
    {
      headerName: "Remark",
      width: 150,
      renderCell: ({ row }) => (
        <Input
          value={row.remark}
          onChange={(e) => inputHandler("remark", e.target.value, row.id)}
        />
      ),
    },
  ];

  const challanId = challanInward?.challan;
  const jobworkId = challanInward?.jw;
  const defaultLocation = locationOptions?.[0]?.value;

  useEffect(() => {
    if (!challanId) return;
    // ignore responses that arrive after another challan has been opened
    let cancelled = false;

    const getDetails = async () => {
      setPageLoading(true);
      const { data } = await imsAxios.post(
        "/jwvendor/fetchPendingJWChallanRM",
        { challan: challanId, jw: jobworkId }
      );
      if (cancelled) return;
      setPageLoading(false);
      if (data.code === 200) {
        setRows(
          data.response.data.map((row, index) => ({
            id: index,
            jwQty: row.jw_qty,
            maxQty: row.jw_leftqty,
            jwRate: row.jw_rate,
            partKey: row.part_key,
            jwValue:
              +Number(row.jw_qty).toFixed(2) * +Number(row.jw_rate).toFixed(2),
            partName: row.part_name,
            partNo: row.part_no,
            uom: row.uom,
            location: defaultLocation,
            hsn: row.hsn,
            remark: "",
          }))
        );
      } else {
        toast.error(data.message.msg);
      }
    };

    getDetails();

    return () => {
      cancelled = true;
    };
  }, [challanId, jobworkId, defaultLocation]);

  const inputHandler = (name, value, id) => {
    let arr = rows;
    arr = arr.map((row) => {
      let obj = row;
      console.log(name, value, id);
      if (obj.id === id) {
        if (name === "inpQty") {
          obj = {
            ...obj,
            [name]: value,
            jwValue: +Number(value).toFixed(2) * +Number(row.jwRate).toFixed(2),
          };
        } else if (name === "jwRate") {
          obj = {
            ...obj,
            [name]: value,
            jwValue: +Number(value).toFixed(2) * +Number(row.inpQty).toFixed(2),
          };
        } else {
          obj = {
            ...obj,
            [name]: value,
          };
        }
        return obj;
      } else {
        return obj;
      }
    });
    setRows(arr);
  };
  const submitHandler = async () => {
    let validationError = "";
    rows.forEach((row) => {
      if (row.inpQty === "" || row.inpQty === 0) {
        validationError = "qty";
      } else if (row.jwRate === "" || row.jwRate === 0) {
      } else if (row.location === "") {
        validationError = "location";
      } else if (row.hsn === "") {
        validationError = "hsn";
      }
    });
    if (validationError === "qty") {
      return toast.error(
        "",
        "All Components should have Quantity more than 0",
        "error"
      );
    } else if (validationError === "rate") {
      return toast.error(
        "",
        "All Components should have rate more than 0",
        "error"
      );
    } else if (validationError === "location") {
      return toast.error("", "All Components should have location", "error");
    } else if (validationError === "hsn") {
      return toast.error("", "All Components should have HSN Code", "error");
    }
    if (validationError === "") {
      let finalObj = {
        component: rows.map((row) => row.partKey),
        qty: rows.map((row) => row.inpQty),
        location: rows.map((row) => row.location),
        challan_ref: challanInward.challan,
        jw_ref: challanInward.jw,
        remark: rows.map((row) => row.remark),
        hsncode: rows.map((row) => row.hsn),
      };
      // console.log("finalObj", finalObj);
      // return;
      setSubmitLoading(true);
      const { data } = await imsAxios.post("/jwvendor/minVendorRM", finalObj);
      setSubmitLoading(false);
      if (data.code === 200) {
        toast.success(data.message);
        getRows();
        setChallanInward(false);
      } else {
        toast.error(data.message.msg);
      }
    }
  };
 
  const removeRows = (id) => {
    let arr = rows;
    arr = arr.filter((row) => row.id !== id);
    setRows(arr);
  };
  console.log(locationOptions);
  return (
    <Drawer
      width="100vw"
      open={challanInward}
      onClose={() => setChallanInward(false)}
      title={`${challanInward.challan}`}
      extra={
        <Space>
          {/* <Button onClick={resetFunction}>Reset</Button> */}
          <Button
            type="primary"
            loading={submitLoading}
            onClick={submitHandler}
          >
            Submit
          </Button>
        </Space>
      }
    >
      <Row gutter={4} style={{ height: "100%" }}>
        {/* <Col span={6}>
          <Col span={24} style={{ height: "35%" }}>
            <TaxDetailCard totalValues={totalValues} loading={loading} />
          </Col>
        </Col> */}
        <Col span={24}>
          <Card
            size="small"
            style={{ height: "100%" }}
            bodyStyle={{ padding: 0, height: "100%" }}
          >
            <Skeleton active loading={pageLoading} />
            <Skeleton active loading={pageLoading} />
            <Skeleton active loading={pageLoading} />
            <Skeleton active loading={pageLoading} />
            <Skeleton active loading={pageLoading} />
            {!pageLoading && <FormTable columns={columns} data={rows} />}
          </Card>
        </Col>
      </Row>
    </Drawer>
  );
}

export default ChallanInward;
