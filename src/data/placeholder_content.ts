export const placeholderContent = {
  body: 'Các màn tiếp theo sẽ lên dần. Phần bạn vừa đi qua là bản làm lại mới.',
  greeting: (name?: string) => (name ? `Xin chào, ${name}` : 'Xin chào'),
  reset: 'Làm lại từ đầu (chỉ khi dev)',
  signOut: 'Đăng xuất',
  title: 'Phần tiếp theo đang được xây',
} as const;
