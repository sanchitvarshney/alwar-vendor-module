import React, { useState, useEffect, useRef } from "react";
import {
  Route,
  Routes,
  useNavigate,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import Rout from "./Routes/Routes";
import { useSelector, useDispatch } from "react-redux/es/exports";
import "./axiosInterceptor";
import "buffer";
import {
  logout,
  setNotifications,
  setTestPages,
  setLocations,
  setUser,
  setSession,
} from "./Features/loginSlice.js/loginSlice";
import socket from "./Components/socket.js";
import Notifications from "./Components/Notifications";
import AppShell from "./Components/Shell/AppShell";
import ContentPasteSearchIcon from "@mui/icons-material/ContentPasteSearch";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import {  ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { imsAxios } from "./axiosInterceptor";
import {
  getCurrentFinancialYearSession,
  getFinancialYearSessionOptions,
} from "./utils/financialYear";

const App = () => {
  const { user, notifications } = useSelector(
    (state) => state.login
  );
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMessageNotifications, setShowMessageNotifications] =
    useState(false);
  const [newNotification, setNewNotification] = useState(null);
  const { pathname } = useLocation();
  const [testToggleLoading, setTestToggleLoading] = useState(false);
  const [testPage, setTestPage] = useState(false);
  const notificationsRef = useRef();
  const [searchParams] = useSearchParams();
  const logoutHandler = async () => {
    try {
      if (user?.token) {
        await imsAxios.post(
          "/auth/logout",
        );
      }
    } catch (error) {
      // logout API failure is non-blocking; local logout still proceeds
    } finally {
      dispatch(logout());
    }
  };
  const deleteNotification = (id) => {
    let arr = notifications;
    arr = arr.filter((not) => not.ID !== id);
    dispatch(setNotifications(arr));
  };

  const handleChangePageStatus = (value) => {
    let status = value ? "TEST" : "LIVE";
    socket.emit("setPageStatus", {
      page: pathname,
      status: status,
    });
    setTestToggleLoading(true);
    setTestPage(value);
  };
  const getLocations = async () => {
    // setPageLoading(true);
    const { data } = await imsAxios.get("/jwvendor/fetchAllotedLocation");
    // setPageLoading(false);

    if (data.code === 200) {
      let arr = data.data.map((row) => ({
        text: row.text,
        value: row.id,
      }));
      dispatch(setLocations(arr));
    }
  };
  // notifications recieve handlers
  //extract the information
  function decodeJwt(token) {
    var base64Payload = token.split(".")[1];
    var payload = decodeURIComponent(
      atob(base64Payload)
        .split("")
        .map(function (c) {
          return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join("")
    );
    return JSON.parse(payload);
  }
  useEffect(() => {
    if (Notification.permission === "default") {
      Notification.requestPermission();
    }
   
    var getTokenFromUrl = searchParams.get("token");
    if (getTokenFromUrl) {
      var payload = decodeJwt(getTokenFromUrl);

      imsAxios.defaults.headers["Authorization"] = getTokenFromUrl;
      imsAxios.defaults.headers["session"] = getCurrentFinancialYearSession();
      localStorage.setItem(
        "loggedInUserVendor",
        JSON.stringify({
          token: getTokenFromUrl,
          email: payload.crn_email,
          emailConfirmed: "C",
          favPages: "[]",
          id: payload.crn_id,
          mobileConfirmed: "C",
          passwordChanged: "C",
          phone: payload.crn_mobile,
          userName: payload.user_name,
        })
      );
      dispatch(
        setUser({
          token: getTokenFromUrl,
          email: payload.crn_email,
          emailConfirmed: "C",
          favPages: "[]",
          id: payload.crn_id,
          mobileConfirmed: "C",
          passwordChanged: "C",
          phone: payload.crn_mobile,
          userName: payload.user_name,
        })
      );
      navigate("/requests/pending");
    }
    if (user) {
      socket.emit("fetch_notifications", { source: "react" });
    }
    getLocations();
    // run once on mount only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (user && !user.session) {
      dispatch(setSession(getCurrentFinancialYearSession()));
    }
  }, [dispatch, user]);
  
  useEffect(() => {
    if (!user && !searchParams.get("token")) {
      navigate("/login");
    } else if (user) {
      if (user.token) {
        socket.emit("fetch_notifications", { source: "react" });
        getLocations();
      }
      // getting new notification
      getLocations();
      socket.on("socket_receive_notification", (data) => {
        if (data.type === "message") {
          let arr = notificationsRef.current.filter(
            (not) => not.conversationId !== data.conversationId
          );
          arr = [data, ...arr];
          if (arr) {
            dispatch(setNotifications(arr));
          }
          setNewNotification(data);
        } else if (data[0].msg_type === "file") {
          data = data[0];
          let arr = notificationsRef.current;
          arr = arr.map((not) => {
            if (not.notificationId === data.notificationId) {
              return {
                ...data,
                type: data.msg_type,
                title: data.request_txt_label,
                details: data.req_date,
                file: JSON.parse(data.other_data).fileUrl,
              };
            } else {
              return not;
            }
          });
          if (arr) {
            dispatch(setNotifications(arr));
          }
          setNewNotification(data);
        }
      });
      // getting all notifications
      socket.on("all-notifications", (data) => {
        let arr = data.data;
        arr = arr.map((row) => {
          return {
            ...row,
            type: row.msg_type,
            title: row.request_txt_label,
            details: row.req_date,
            file: JSON.parse(row.other_data).fileUrl,
          };
        });
        dispatch(setNotifications(arr));
      });
      // event for starting detail
      socket.on("download_start_detail", (data) => {
        if (data.title && data.details) {
          let arr = notificationsRef.current;
          arr = [data, ...arr];
          dispatch(setNotifications(arr));
        }
      });
      // getting percentages
      socket.on("getting-loading-percentage", (data) => {
        let arr = notificationsRef.current;
        if (
          arr.filter((row) => row.notificationId === data.notificationId)[0]
        ) {
          arr = arr.map((row) => {
            if (row.notificationId === data.notificationId) {
              let obj = row;
              obj = {
                ...row,
                ...data,
              };
              return obj;
            } else {
              return row;
            }
          });
        } else {
          arr = [data, ...arr];
        }
        dispatch(setNotifications(arr));
      });
      socket.on("getPageStatus", (data) => {
        setTestToggleLoading(false);
        let pages;
        if (user.testPages) {
          pages = user.testPages;
        } else {
          pages = [];
        }

        let arr = [];
        for (const property in data) {
          if (property.includes("/")) {
            if (data[property] === "TEST") {
              let obj = { url: property, status: data[property] };
              arr = [obj, ...arr];
            }
            if (data[property] === "LIVE" && property.includes("/")) {
              pages = pages.filter((page) => page.url === property);
            }
          }
        }
        dispatch(setTestPages(arr));
        pages.forEach((page) => {
          if (page.url === pathname) {
            setTestPage(true);
          } else {
            setTestPage(false);
          }
        });
      });
    }
    // socket listeners are (re)registered only when the user changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);
  useEffect(() => {
    setShowMessageNotifications(false);
    setShowNotifications(false);
  }, [navigate]);
  useEffect(() => {
    notificationsRef.current = notifications;
  }, [notifications]);
  useEffect(() => {
    if (newNotification?.type) {
      if (Notification.permission === "default") {
        Notification.requestPermission(function (permission) {
          if (permission === "default") {
            let notification = new Notification(newNotification.title, {
              body: newNotification.message,
            });
            notification.onclick = () => {
              notification.close();
              window.parent.focus();
            };
          }
        });
      } else {
        let notification = new Notification(newNotification?.title, {
          body: newNotification?.message,
        });
        notification.onclick = () => {
          notification.close();
          window.parent.focus();
        };
      }
    }
  }, [newNotification]);
  useEffect(() => {
    if (showMessageNotifications) {
      setShowNotifications(false);
    }
  }, [showMessageNotifications]);
  useEffect(() => {
    if (showNotifications) {
      setShowMessageNotifications(false);
    }
  }, [showNotifications]);
  useEffect(() => {
    if (user?.testPages) {
      let match = user.testPages.filter((page) => page.url === pathname)[0];
      if (match) {
        setTestPage(true);
      } else {
        setTestPage(false);
      }
    }
  }, [pathname, user]);

  const sessionOptions = getFinancialYearSessionOptions(2022);
    const handleSelectSession = (value) => {
    dispatch(setSession(value));
  };

  const navItems = [
    { label: "Analysis", to: "/jobwork-analysis", icon: <ContentPasteSearchIcon /> },
    { label: "Inventory Report", to: "/jobwork-inventory-report", icon: <Inventory2OutlinedIcon /> },
  ];
  const sessionList = sessionOptions.map((o) => ({
    value: o.value,
    label: o.label ?? o.value,
  }));
  const currentSession = user?.session || getCurrentFinancialYearSession();
  if (!sessionList.some((o) => o.value === currentSession)) {
    sessionList.push({ value: currentSession, label: currentSession });
  }
  const pageNotifications = notifications.filter((not) => not?.type !== "message");

  const routes = (
    <Routes>
      {Rout.map((route, index) => (
        <Route key={index} path={route.path} element={<route.main />} />
      ))}
    </Routes>
  );

  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={1500}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick
        limit={1}
        rtl={false}
        pauseOnFocusLoss
        pauseOnHover
      />
      {user ? (
        <AppShell
          user={user}
          navItems={navItems}
          session={currentSession}
          sessionOptions={sessionList}
          onSessionChange={handleSelectSession}
          onLogout={logoutHandler}
          notificationCount={pageNotifications.length}
          notificationPending={notifications.some(
            (not) => not?.loading || not?.status === "pending"
          )}
          notificationsNode={
            <Notifications
              source={"notifications"}
              showNotifications={true}
              notifications={pageNotifications}
              deleteNotification={deleteNotification}
            />
          }
          showTestSwitch={user.type && user.type.toLowerCase() === "developer"}
          testPage={testPage}
          testLoading={testToggleLoading}
          onTestChange={handleChangePageStatus}
        >
          <div
            style={{
              opacity: testPage ? 0.5 : 1,
              pointerEvents: testPage ? "none" : "all",
            }}
          >
            {routes}
          </div>
        </AppShell>
      ) : (
        routes
      )}
    </>
  );
};

export default App;
