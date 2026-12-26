
import { useState, useEffect } from 'react';
import API_BASE_URL from '../config/api';
import Profile from './Profile';
import Products from './Products';
import BrowseProducts from './BrowseProducts';
import MyOrders from './MyOrders';
import EntrepreneurOrders from './EntrepreneurOrders';
import ServiceRequests from './ServiceRequests';
import EntrepreneurServiceRequests from './EntrepreneurServiceRequests';
import BusinessProfile from './BusinessProfile';
import AdminDashboard from './AdminDashboard';
import AdminProducts from './AdminProducts';
import AdminOrders from './AdminOrders';
import AdminServiceRequests from './AdminServiceRequests';
import Availability from './Availability';
import Earnings from './Earnings';
import Complaints from './Complaints';
import AdminComplaints from './AdminComplaints';
import AdminAnalytics from './AdminAnalytics';

function Dashboard({ user: initialUser, onLogout, onUserUpdate }) {
  const [user, setUser] = useState(initialUser);

  const [overviewStats, setOverviewStats] = useState({
    myProducts: 0,
    newRequests: 0,
    totalOrders: 0,
    myOrders: 0,
    serviceRequests: 0
  });

  const isAdmin = user?.role === 'admin';
  const isEntrepreneur = user?.role === 'entrepreneur';

  const [activeTab, setActiveTab] = useState(
    initialUser?.role === 'admin'
      ? 'Entrepreneur Verification'
      : 'Overview'
  );

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('hunarhub_token');

        const response = await fetch(
          `${API_BASE_URL}/api/auth/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (response.ok) {
          setUser(data.user);
          localStorage.setItem(
            'hunarhub_user',
            JSON.stringify(data.user)
          );
        } else {
          console.log(data.message);
        }
      } catch (error) {
        console.error('Profile loading failed:', error);
      }
    };

    fetchProfile();
  }, []);

  // Fetch Entrepreneur Overview Statistics
  useEffect(() => {
    const fetchOverviewStats = async () => {
      if (!isEntrepreneur || activeTab !== 'Overview') {
        return;
      }

      try {
        const token = localStorage.getItem('hunarhub_token');

        const headers = {
          Authorization: `Bearer ${token}`
        };

        const [productResponse, requestResponse, orderResponse] =
          await Promise.all([
            fetch(`${API_BASE_URL}/api/products/my-products`, {
              headers
            }),
            fetch(`${API_BASE_URL}/api/service-requests/entrepreneur-requests`, {
              headers
            }),
            fetch(`${API_BASE_URL}/api/orders/entrepreneur-orders`, {
              headers
            })
          ]);

        const [productData, requestData, orderData] =
          await Promise.all([
            productResponse.json(),
            requestResponse.json(),
            orderResponse.json()
          ]);

        if (
          !productResponse.ok ||
          !requestResponse.ok ||
          !orderResponse.ok ||
          !productData.success ||
          !requestData.success ||
          !orderData.success
        ) {
          throw new Error('Failed to load overview statistics.');
        }

        const pendingRequests = requestData.requests.filter(
          request => request.status === 'Pending'
        ).length;

        setOverviewStats({
          myProducts: productData.count,
          newRequests: pendingRequests,
          totalOrders: orderData.count
        });

      } catch (error) {
        console.error('Overview statistics loading failed:', error);
      }
    };

    fetchOverviewStats();
  }, [isEntrepreneur, activeTab]);

  // Fetch Customer Overview Statistics
  useEffect(() => {
    const fetchCustomerOverviewStats = async () => {
      if (isEntrepreneur || isAdmin || activeTab !== 'Overview') {
        return;
      }

      try {
        const token = localStorage.getItem('hunarhub_token');

        const headers = {
          Authorization: `Bearer ${token}`
        };

        const [orderResponse, requestResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/api/orders/my-orders`, { headers }),
          fetch(`${API_BASE_URL}/api/service-requests/my-requests`, { headers })
        ]);

        const [orderData, requestData] = await Promise.all([
          orderResponse.json(),
          requestResponse.json()
        ]);

        if (
          !orderResponse.ok ||
          !requestResponse.ok ||
          !Array.isArray(orderData.orders) ||
          !Array.isArray(requestData.requests)
        ) {
          throw new Error('Failed to load customer overview statistics.');
        }

        setOverviewStats(previous => ({
          ...previous,
          myOrders: orderData.orders.length,
          serviceRequests: requestData.requests.length
        }));

      } catch (error) {
        console.error('Customer overview statistics loading failed:', error);
      }
    };

    fetchCustomerOverviewStats();
  }, [isEntrepreneur, isAdmin, activeTab]);

  const customerMenu = [
    'Overview',
    'Browse Products',
    'My Orders',
    'Service Requests',
    'Complaints',
    'My Profile'
  ];

  const entrepreneurMenu = [
    'Overview',
    'My Products',
    'Add Product',
    'Business Profile',
    'Availability',
    'Earnings Overview',
    'Service Requests',
    'My Orders',
    'Complaints',
    'My Profile'
  ];

  const adminMenu = [
    'Entrepreneur Verification',
    'Product Management',
    'Order Monitoring',
    'Service Request Monitoring',
    'Complaint Management',
    'Platform Analytics'
  ];

  const menuItems = isAdmin
    ? adminMenu
    : isEntrepreneur
      ? entrepreneurMenu
      : customerMenu;

  return (
    <div className="dashboard">
      <aside className="dashboard-sidebar">
        <h2 className="dashboard-logo">
          Hunar<span>Hub</span>
        </h2>

        <p className="dashboard-role">
          {isAdmin
            ? 'ADMIN PANEL'
            : isEntrepreneur
              ? 'ENTREPRENEUR PANEL'
              : 'CUSTOMER PANEL'}
        </p>

        <nav className="dashboard-menu">
          {menuItems.map((item) => (
            <button
              key={item}
              className={activeTab === item ? 'active' : ''}
              onClick={() => setActiveTab(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <button className="dashboard-logout" onClick={onLogout}>
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>{activeTab}</h1>
            <p>Welcome to your HunarHub dashboard.</p>
          </div>

          <div className="dashboard-user">
            <span>Welcome, {user?.name}</span>
          </div>
        </header>

        {isAdmin && activeTab === 'Entrepreneur Verification' && (
          <AdminDashboard />
        )}

        {isAdmin && activeTab === 'Product Management' && (
          <AdminProducts />
        )}

        {isAdmin && activeTab === 'Order Monitoring' && (
          <AdminOrders />
        )}

        {isAdmin && activeTab === 'Service Request Monitoring' && (
          <AdminServiceRequests />
        )}

        {isAdmin && activeTab === 'Complaint Management' && (
          <AdminComplaints />
        )}

        {isAdmin && activeTab === 'Platform Analytics' && (
          <AdminAnalytics />
        )}

        {activeTab === 'Overview' && (
          <>
            <section className="dashboard-welcome">
              <div>
                <span>
                  {isEntrepreneur
                    ? 'GROW YOUR LOCAL BUSINESS'
                    : 'YOUR MARKETPLACE JOURNEY'}
                </span>

                <h2>
                  {isEntrepreneur
                    ? `Welcome, ${user?.name}!`
                    : `Hello, ${user?.name}!`}
                </h2>

                <p>
                  {isEntrepreneur
                    ? 'Showcase your skills and connect with more customers.'
                    : 'Discover handmade products and talented local artisans.'}
                </p>
              </div>
              <div className="dashboard-welcome-icon">
                {isEntrepreneur ? '🎨' : '🛍️'}
              </div>
            </section>

            <section className="dashboard-stats">
              {(
                isEntrepreneur
                  ? [
                      ['My Products', overviewStats.myProducts, '📦'],
                      ['New Requests', overviewStats.newRequests, '📩'],
                      ['Total Orders', overviewStats.totalOrders, '🛒']
                    ]
                  : [
                      ['My Orders', overviewStats.myOrders, '🛍️'],
                      ['Service Requests', overviewStats.serviceRequests, '📩'],
                      ['Saved Items', '0', '❤️']
                    ]
              ).map(([title, value, icon]) => (
                <div className="dashboard-stat-card" key={title}>
                  <span>{icon}</span>
                  <div>
                    <h3>{value}</h3>
                    <p>{title}</p>
                  </div>
                </div>
              ))}
            </section>

            <section className="dashboard-content-card">
              <h2>
                {isEntrepreneur ? 'Business Overview' : 'Explore HunarHub'}
              </h2>

              <p>
                {isEntrepreneur
                  ? 'Your business dashboard is ready. Start by adding your products and showcasing your skills.'
                  : 'Your customer dashboard is ready. Explore handmade products and connect with local artisans.'}
              </p>
            </section>
          </>
        )}

        {activeTab === 'My Profile' && (
  <Profile
    user={user}
    onUserUpdate={(updatedUser) => {
      setUser(updatedUser);
      onUserUpdate?.(updatedUser);
    }}
  />
)}

{isEntrepreneur &&
  (activeTab === 'My Products' || activeTab === 'Add Product') && (
    <Products />
  )}

  {!isEntrepreneur && activeTab === 'Browse Products' && (
    <BrowseProducts />
  )}

  {!isEntrepreneur && activeTab === 'My Orders' && (
    <MyOrders />
  )}

  {isEntrepreneur && activeTab === 'My Orders' && (
    <EntrepreneurOrders />
  )}

  {!isEntrepreneur && activeTab === 'Service Requests' && <ServiceRequests />}

  {isEntrepreneur && activeTab === 'Service Requests' && (
    <EntrepreneurServiceRequests />
  )}

  {isEntrepreneur && activeTab === 'Business Profile' && (
    <BusinessProfile user={user} />
  )}

  {isEntrepreneur && activeTab === 'Availability' && (
    <Availability />
  )}

  {isEntrepreneur && activeTab === 'Earnings Overview' && (
    <Earnings />
  )}

  {!isAdmin && activeTab === 'Complaints' && (
    <Complaints />
  )}

        {activeTab !== 'Overview' &&
          activeTab !== 'My Profile' &&
          activeTab !== 'My Products' &&
          activeTab !== 'Add Product' &&
          activeTab !== 'Browse Products' &&
          activeTab !== 'My Orders' && 
          activeTab !== 'Service Requests' && 
          activeTab !== 'Business Profile' && 
          activeTab !== 'Availability' &&
          activeTab !== 'Earnings Overview' &&
          activeTab !== 'Complaints' &&
          activeTab !== 'Entrepreneur Verification' &&
          activeTab !== 'Product Management' &&
          activeTab !== 'Order Monitoring' &&
          activeTab !== 'Service Request Monitoring' &&
          activeTab !== 'Complaint Management' &&
          activeTab !== 'Platform Analytics' && (
          <section className="dashboard-content-card">
            <h2>{activeTab}</h2>
            <p>
              The {activeTab} section will be developed in the next steps.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
