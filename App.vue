<script>
import { applyTabBarLocale } from "./utils/i18n";

export default {
  onLaunch() {
    console.log("Feast For You miniapp launched");
    applyTabBarLocale();
  }
};
</script>

<style>
page {
  background: #fff6fb;
  color: #473b45;
  font-size: 28rpx;
}

.card {
  background: #ffffff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin: 20rpx;
  box-shadow: 0 8rpx 20rpx rgba(255, 94, 148, 0.08);
}

.title {
  font-size: 34rpx;
  font-weight: 600;
  color: #ff5e94;
}

.btn-primary {
  background: linear-gradient(90deg, #ff7fac, #ff5e94);
  color: #fff;
  border-radius: 999rpx;
}
</style>
