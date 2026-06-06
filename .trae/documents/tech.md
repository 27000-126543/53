## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层 (React + Vite)"
        A["游客端页面"]
        B["运营调度中心"]
        C["设备维护端"]
        D["财务分析端"]
        E["管理控制台"]
        F["消息中心"]
    end
    subgraph "状态层 (Zustand)"
        G["用户状态Store"]
        H["票务Store"]
        I["客流监控Store"]
        J["消息Store"]
    end
    subgraph "后端层 (Express + TS)"
        K["Auth API"]
        L["Ticketing API"]
        M["Attraction/Ride API"]
        N["Maintenance API"]
        O["Finance API"]
        P["Admin API"]
        Q["Complaint API"]
        R["Notification API"]
    end
    subgraph "数据层 (Mock Data)"
        S["用户数据"]
        T["票务/订单数据"]
        U["游乐项目数据"]
        V["设备维护数据"]
        W["财务数据"]
        X["客流数据"]
        Y["投诉工单数据"]
    end
    subgraph "外部服务"
        Z["天气API(模拟)"]
        AA["推送通知(模拟)"]
    end
    A & B & C & D & E & F --> G & H & I & J
    G & H & I & J --> K & L & M & N & O & P & Q & R
    K & L & M & N & O & P & Q & R --> S & T & U & V & W & X & Y
    L --> Z
    R --> AA
```

## 2. 技术说明
- 前端：React 18 + TypeScript + Vite 6 + React Router v6 + Tailwind CSS 3 + Zustand 4 + Lucide React + Recharts
- 初始化工具：vite-init (react-express-ts 模板)
- 后端：Express 4 + TypeScript (ESM)
- 数据库：内存 Mock 数据 + 本地 JSON 文件持久化
- 图表：Recharts 2
- 实时消息：SSE (Server-Sent Events) 模拟实时推送

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| /login | 登录与角色选择 |
| /visitor | 游客首页/购票页 |
| /visitor/play | 智能游玩(路线+预约) |
| /visitor/dining | 餐饮点餐 |
| /visitor/complaint | 投诉中心 |
| /operator | 运营调度中心 |
| /maintenance | 设备维护中心 |
| /finance | 财务分析面板 |
| /admin | 管理控制台 |
| /messages | 消息中心 |

## 4. API 定义

```typescript
// 用户与认证
interface LoginRequest { username: string; password: string; role: UserRole; }
interface LoginResponse { token: string; user: User; }

// 票务
interface DynamicPriceRequest { date: string; ticketType: 'single' | 'multi' | 'annual'; weather?: string; }
interface Ticket { id: string; type: string; price: number; qrCode: string; validFrom: string; validTo: string; }

// 游乐项目
interface Attraction { id: string; name: string; waitTime: number; capacity: number; currentLoad: number; status: 'open' | 'closed' | 'maintenance'; location: { x: number; y: number }; }
interface FastPassReservation { id: string; attractionId: string; timeSlot: string; status: 'confirmed' | 'waitlist' | 'used' | 'expired'; }

// 设备维护
interface MaintenanceRecord { id: string; deviceId: string; type: 'inspection' | 'maintenance' | 'repair'; status: 'pending' | 'in_progress' | 'completed'; createdAt: string; assignee?: string; }

// 财务
interface DailyRevenue { date: string; tickets: number; dining: number; merchandise: number; total: number; }
interface RevenueByAttraction { attractionId: string; name: string; revenue: number; percentage: number; }

// 投诉
interface Complaint { id: string; visitorId: string; type: string; content: string; department: string; status: 'pending' | 'assigned' | 'processing' | 'resolved' | 'closed'; createdAt: string; }

// 客流
interface ZoneDensity { zoneId: string; name: string; density: number; threshold: number; level: 'normal' | 'caution' | 'warning' | 'danger'; }

// 消息
interface Notification { id: string; type: 'ticket' | 'reservation' | 'workorder' | 'complaint' | 'price' | 'alert'; title: string; content: string; targetRole?: string; targetUserId?: string; read: boolean; createdAt: string; }

// 管理配置
interface CapacityRule { attractionId: string; maxCapacity: number; densityThreshold: number; }
interface PriceRule { basePrice: number; holidayMultiplier: number; weatherBadMultiplier: number; peakHourMultiplier: number; }
```

## 5. 后端架构图

```mermaid
graph LR
    A["路由层 Routes"] --> B["控制层 Controllers"]
    B --> C["服务层 Services"]
    C --> D["数据层 Data/Mock Repos"]
    D --> E["持久化(JSON文件)"]
    F["SSE 推送服务"] --> B
    G["定时任务服务(月度报告/保养计划)"] --> C
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    USER {
        string id PK
        string username
        string password
        UserRole role
        string name
        string phone
    }
    TICKET {
        string id PK
        string userId FK
        string type
        number price
        string qrCode
        string validFrom
        string validTo
        TicketStatus status
    }
    ATTRACTION {
        string id PK
        string name
        number waitTime
        number capacity
        number currentLoad
        AttractionStatus status
        number runtimeHours
    }
    RESERVATION {
        string id PK
        string ticketId FK
        string attractionId FK
        string timeSlot
        ReservationStatus status
    }
    MAINTENANCE_ORDER {
        string id PK
        string attractionId FK
        string assigneeId FK
        MaintenanceType type
        MaintenanceStatus status
        string description
        string createdAt
    }
    COMPLAINT {
        string id PK
        string visitorId FK
        string type
        string content
        string department
        ComplaintStatus status
        string createdAt
    }
    REVENUE {
        string id PK
        string date
        number tickets
        number dining
        number merchandise
    }
    NOTIFICATION {
        string id PK
        string userId FK
        string type
        string title
        string content
        boolean read
        string createdAt
    }
    USER ||--o{ TICKET : owns
    TICKET ||--o{ RESERVATION : has
    ATTRACTION ||--o{ RESERVATION : booked
    ATTRACTION ||--o{ MAINTENANCE_ORDER : requires
    USER ||--o{ MAINTENANCE_ORDER : assigned
    USER ||--o{ COMPLAINT : submits
    USER ||--o{ NOTIFICATION : receives
```

### 6.2 初始数据
- 系统内置 5 个测试用户（每角色各一）
- 12 个主题公园游乐项目
- 模拟近 30 天客流、收入数据
- 10+ 条模拟消息、工单、投诉记录
- 默认容量与票价浮动规则
