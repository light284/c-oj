/* ============================================================
 *  C-OJ 题库数据
 *  纯静态，无需后端。所有题目都能在浏览器本地立即判对错。
 *
 *  字段说明
 *    id          题号（字符串）
 *    title       题目标题
 *    kp          主知识点编号
 *    difficulty  1=入门  2=进阶  3=挑战
 *    type        single 单选 | multiple 多选 | blank 填空
 *    stem        题干
 *    code        可选的代码片段（等宽显示）
 *    options     [{ key, text }]，single / multiple 用
 *    answer      单选 ['B'] / 多选 ['A','C'] / 填空 ['66','-3 -1']
 *    blanks      填空题的空数（默认 = answer.length）
 *    explanation 解析（判完对错后展示，这是学习的关键）
 *    pitfall     常见误区（可选）
 * ============================================================ */

var KP_LIST = [
  { id: 'kp01', name: '变量与数据类型', desc: '基本类型、字节数、取值范围、字符与 ASCII' },
  { id: 'kp02', name: '运算符与表达式', desc: '算术、自增自减、优先级、短路求值、类型转换' },
  { id: 'kp03', name: '输入输出', desc: 'printf / scanf 格式控制，常用转义' },
  { id: 'kp04', name: '分支结构', desc: 'if / else、switch 穿透、条件运算符' },
  { id: 'kp05', name: '循环结构', desc: 'for / while / do-while、break 与 continue、嵌套' },
  { id: 'kp06', name: '数组', desc: '一维/二维数组、下标、初始化、越界' },
  { id: 'kp07', name: '字符串', desc: '字符数组、\'\\0\' 结尾、strlen/strcpy/strcat' },
  { id: 'kp08', name: '函数', desc: '定义与调用、值传递、递归、static 局部变量' },
  { id: 'kp09', name: '指针', desc: '取地址与解引用、指针与数组、指针运算' },
  { id: 'kp10', name: '结构体', desc: 'struct 定义、成员访问、内存对齐' },
  { id: 'kp11', name: '文件操作', desc: 'fopen / fclose / fgetc，返回值判断' },
  { id: 'kp12', name: '预处理与宏', desc: '#define 宏替换、#include 查找顺序' }
];

var PROBLEMS = [
  {
    id: '1001',
    title: 'sizeof(int) 到底是多少',
    kp: 'kp01',
    difficulty: 1,
    type: 'single',
    stem: '在绝大多数主流编译器（Windows 的 MSVC、Linux 的 gcc）下，sizeof(int) 的值是？',
    options: [
      { key: 'A', text: '1' },
      { key: 'B', text: '2' },
      { key: 'C', text: '4' },
      { key: 'D', text: '8' }
    ],
    answer: ['C'],
    explanation:
      'C 标准只规定 int 至少 16 位，具体宽度由编译器决定。主流 32/64 位平台上的编译器一律让 int 占 4 字节。sizeof 的单位是字节，不是位。',
    pitfall: '容易以为“64 位系统上 int 变成 8 字节”。不会——64 位系统上变长的是指针和 long，int 仍然 4 字节。'
  },
  {
    id: '1002',
    title: '浮点数为什么不能直接比较相等',
    kp: 'kp01',
    difficulty: 2,
    type: 'single',
    stem: '下面程序的输出是？',
    code: 'float a = 0.1f;\nif (a == 0.1)\n    printf("相等");\nelse\n    printf("不相等");',
    options: [
      { key: 'A', text: '相等' },
      { key: 'B', text: '不相等' },
      { key: 'C', text: '编译错误' },
      { key: 'D', text: '什么都不输出' }
    ],
    answer: ['B'],
    explanation:
      '0.1 在二进制里是无限循环小数，任何浮点类型都无法精确表示。0.1f 只有 float 精度（约 7 位有效数字），0.1 是 double 精度（约 15 位），提升到同一精度后低位不同，所以不相等。',
    pitfall: '浮点数判等要用误差范围：fabs(a - b) < 1e-6，而不是 ==。'
  },
  {
    id: '1003',
    title: 'signed char 的取值范围',
    kp: 'kp01',
    difficulty: 1,
    type: 'single',
    stem: '在绝大多数主流编译器中，signed char 能表示的整数范围是？',
    options: [
      { key: 'A', text: '0 ~ 255' },
      { key: 'B', text: '-127 ~ 127' },
      { key: 'C', text: '-128 ~ 127' },
      { key: 'D', text: '-256 ~ 255' }
    ],
    answer: ['C'],
    explanation:
      'char 占 1 字节 = 8 位，signed char 用补码表示，范围 -2⁷ ~ 2⁷-1，即 -128 ~ 127。unsigned char 才是 0 ~ 255。注意 char 本身有没有符号由编译器决定，写代码不要依赖这一点。'
  },
  {
    id: '1004',
    title: '字符其实是整数',
    kp: 'kp01',
    difficulty: 1,
    type: 'blank',
    stem: '下面程序输出的整数是多少？',
    code: "char c = 'A';\nprintf(\"%d\", c + 1);",
    answer: ['66'],
    explanation:
      "'A' 的 ASCII 码是 65，加 1 得 66。用 %d 打印的是整数，所以输出 66；如果换成 %c 打印，就会得到字符 'B'。"
  },

  {
    id: '1005',
    title: 'i++ 与 ++i 的区别',
    kp: 'kp02',
    difficulty: 2,
    type: 'blank',
    stem: '程序输出的三个数字是什么？（数字之间用一个空格分隔）',
    code: 'int i = 5;\nint a = i++;\nint b = ++i;\nprintf("%d %d %d", a, b, i);',
    answer: ['5 7 7'],
    explanation:
      'i++ 是后置自增：先把 5 赋给 a，i 再变成 6。++i 是前置自增：i 先变成 7，再把 7 赋给 b。所以 a=5、b=7、i=7。'
  },
  {
    id: '1006',
    title: '负数取整与取模',
    kp: 'kp02',
    difficulty: 2,
    type: 'blank',
    stem: '程序输出的两个数字是什么？（数字之间用一个空格分隔）',
    code: 'printf("%d ", -7 / 2);\nprintf("%d", -7 % 2);',
    answer: ['-3 -1'],
    explanation:
      '从 C99 起整数除法向零截断，-7/2 = -3（不是 -4）。取模结果的符号跟随被除数，-7%2 = -1（不是 1）。这点和 Python 的 // 与 % 完全不同，从 Python 转过来最容易踩。'
  },
  {
    id: '1007',
    title: '短路求值',
    kp: 'kp02',
    difficulty: 2,
    type: 'single',
    stem: '下面程序的输出是？',
    code: 'int a = 1, b = 0;\nif (a || (b = 5))\n    ;\nprintf("b=%d", b);',
    options: [
      { key: 'A', text: 'b=0' },
      { key: 'B', text: 'b=5' },
      { key: 'C', text: 'b=1' },
      { key: 'D', text: '编译错误' }
    ],
    answer: ['A'],
    explanation:
      '|| 是短路求值：左边 a 已为真，整个表达式必然为真，右边的 (b = 5) 根本不会执行，b 仍是 0。正因如此，if (p != NULL && p->next) 这种写法才是安全的。'
  },
  {
    id: '1008',
    title: '优先级与逻辑结果',
    kp: 'kp02',
    difficulty: 2,
    type: 'blank',
    stem: '下面程序输出什么？（一个整数）',
    code: 'printf("%d", 3 + 4 * 2 > 10 && 5 % 3 == 2);',
    answer: ['1'],
    explanation:
      '先算 4*2=8，3+8=11，11>10 为真。5%3=2，2==2 为真。真 && 真，结果是 1。C 里逻辑表达式的“真”用 1 表示。'
  },

  {
    id: '1009',
    title: 'scanf 忘了写 &',
    kp: 'kp03',
    difficulty: 1,
    type: 'single',
    stem: '下面这段代码最主要的问题是什么？',
    code: 'int a;\nscanf("%d", a);\nprintf("%d", a);',
    options: [
      { key: 'A', text: '完全没有问题' },
      { key: 'B', text: 'scanf 缺少取地址符 &，可能崩溃或读不到正确值' },
      { key: 'C', text: '应该改成 scanf("%d", &a)，并且 printf 也要写 &a' },
      { key: 'D', text: '%d 只能用来读 float' }
    ],
    answer: ['B'],
    explanation:
      'scanf 需要变量的地址才能把输入写进去，a 是 int，必须写 &a。少了 & 时，scanf 会把 a 的值当成地址去写，属于未定义行为——可能崩溃，也可能悄悄改掉别的内存。编译时会出现 warning: format %d expects argument of type int*，务必看警告。'
  },
  {
    id: '1010',
    title: 'printf 控制小数位数',
    kp: 'kp03',
    difficulty: 1,
    type: 'single',
    stem: 'printf("%.2f", 3.14159); 的输出是？',
    options: [
      { key: 'A', text: '3.14' },
      { key: 'B', text: '3.15' },
      { key: 'C', text: '3.14159' },
      { key: 'D', text: '3.1416' }
    ],
    answer: ['A'],
    explanation:
      '%.2f 表示保留 2 位小数。第三位小数是 1，小于 5，直接舍去，得到 3.14。注意 %f 默认保留 6 位小数，3.14159 会输出 3.141590。'
  },
  {
    id: '1011',
    title: '%c 打印字符',
    kp: 'kp03',
    difficulty: 1,
    type: 'blank',
    stem: '下面程序输出什么？',
    code: "int x = 65;\nprintf(\"%c%c\", x, 'A' + 1);",
    answer: ['AB'],
    explanation:
      "%c 按字符打印。65 对应的字符是 'A'；'A'+1 即 66，对应 'B'。所以输出 AB。"
  },

  {
    id: '1012',
    title: 'switch 忘了 break',
    kp: 'kp04',
    difficulty: 2,
    type: 'single',
    stem: '下面程序的输出是？',
    code: 'int x = 2;\nswitch (x) {\ncase 1: printf("a");\ncase 2: printf("b");\ncase 3: printf("c");\ndefault: printf("d");\n}',
    options: [
      { key: 'A', text: 'b' },
      { key: 'B', text: 'bc' },
      { key: 'C', text: 'bcd' },
      { key: 'D', text: 'abcd' }
    ],
    answer: ['C'],
    explanation:
      'switch 匹配到 case 2 之后开始执行，但没有 break 就会一直“穿透”执行后面所有语句，直到遇到 break 或 switch 结束。所以依次执行 b、c、d。这是 switch 最经典的坑。'
  },
  {
    id: '1013',
    title: 'if 里写成了赋值',
    kp: 'kp04',
    difficulty: 2,
    type: 'single',
    stem: '下面程序的输出是？',
    code: 'int x = 0;\nif (x = 5)\n    printf("真");\nelse\n    printf("假");',
    options: [
      { key: 'A', text: '真' },
      { key: 'B', text: '假' },
      { key: 'C', text: '编译错误' },
      { key: 'D', text: '无输出' }
    ],
    answer: ['A'],
    explanation:
      'if (x = 5) 是赋值表达式，x 被赋值为 5，整个表达式的值就是 5（非 0，视为真），所以走 if 分支。本意多半是想写 x == 5。开启 -Wall 时编译器会给警告，这就是为什么编译要加 -Wall。'
  },
  {
    id: '1014',
    title: '嵌套条件运算符',
    kp: 'kp04',
    difficulty: 1,
    type: 'blank',
    stem: '下面程序输出什么？',
    code: 'int a = 3, b = 4, c = 5;\nint max = a > b ? (a > c ? a : c) : (b > c ? b : c);\nprintf("%d", max);',
    answer: ['5'],
    explanation:
      'a > b 即 3 > 4 为假，走冒号后面的部分：b > c 即 4 > 5 也为假，于是取 c，结果是 5。'
  },

  {
    id: '1015',
    title: 'for 循环求和',
    kp: 'kp05',
    difficulty: 1,
    type: 'single',
    stem: '下面程序的输出是？',
    code: 'int i, s = 0;\nfor (i = 1; i <= 10; i++)\n    s += i;\nprintf("%d", s);',
    options: [
      { key: 'A', text: '45' },
      { key: 'B', text: '55' },
      { key: 'C', text: '66' },
      { key: 'D', text: '10' }
    ],
    answer: ['B'],
    explanation:
      'for 的三部分分别是初始化、循环条件、步进。i 从 1 加到 10，循环体执行 10 次，1+2+…+10 = 55。'
  },
  {
    id: '1016',
    title: '嵌套循环执行次数',
    kp: 'kp05',
    difficulty: 1,
    type: 'blank',
    stem: '下面程序一共打印了多少个 * ？（填一个数字）',
    code: 'for (int i = 1; i <= 3; i++) {\n    for (int j = 1; j <= i; j++)\n        printf("*");\n    printf("\\n");\n}',
    answer: ['6'],
    explanation:
      '外层 i 取 1、2、3，内层分别执行 1、2、3 次，共 1+2+3 = 6 个 *，输出是一个 4 行变 3 行的三角形。',
    pitfall: '算嵌套循环总次数时，把内层的次数按外层每一轮分别相加，不要直接相乘。'
  },
  {
    id: '1017',
    title: 'continue 只跳过本次',
    kp: 'kp05',
    difficulty: 2,
    type: 'single',
    stem: '下面程序的输出是？',
    code: 'int i, s = 0;\nfor (i = 1; i <= 10; i++) {\n    if (i % 2)\n        continue;\n    s += i;\n}\nprintf("%d", s);',
    options: [
      { key: 'A', text: '25' },
      { key: 'B', text: '30' },
      { key: 'C', text: '55' },
      { key: 'D', text: '0' }
    ],
    answer: ['B'],
    explanation:
      'i%2 为真说明 i 是奇数，遇到奇数 continue 跳过本次循环剩下的语句，只累加偶数：2+4+6+8+10 = 30。continue 跳过本次，break 才是终止整个循环。'
  },
  {
    id: '1018',
    title: 'do-while 至少执行一次',
    kp: 'kp05',
    difficulty: 2,
    type: 'blank',
    stem: '下面程序输出什么？',
    code: 'int i = 10, n = 0;\ndo {\n    n++;\n    i++;\n} while (i < 5);\nprintf("%d", n);',
    answer: ['1'],
    explanation:
      'do-while 先执行循环体再判断条件，所以至少执行一次。第一轮后 n=1、i=11，条件 i<5 不成立，退出循环，输出 1。用 while 写的话这里一次都不会执行，输出 0。'
  },

  {
    id: '1019',
    title: '数组下标越界',
    kp: 'kp06',
    difficulty: 1,
    type: 'single',
    stem: '关于下面这段代码，说法正确的是？',
    code: 'int a[5];\na[5] = 100;',
    options: [
      { key: 'A', text: '合法，a[5] 是数组最后一个元素' },
      { key: 'B', text: '越界写，属于未定义行为' },
      { key: 'C', text: '编译器会直接报错' },
      { key: 'D', text: '数组会自动扩容到 6 个元素' }
    ],
    answer: ['B'],
    explanation:
      'int a[5] 的合法下标是 0~4，最后一个元素是 a[4]。a[5] 已越界。C 语言不做下标检查，编译能通过，运行时会写到数组后面的内存——可能覆盖别的变量、可能崩溃，也可能看起来“没事”，最后一种最危险。'
  },
  {
    id: '1020',
    title: '数组部分初始化的默认值',
    kp: 'kp06',
    difficulty: 1,
    type: 'single',
    stem: '下面程序的输出是？',
    code: 'int a[5] = {1, 2};\nprintf("%d", a[3]);',
    options: [
      { key: 'A', text: '0' },
      { key: 'B', text: '随机值' },
      { key: 'C', text: '2' },
      { key: 'D', text: '编译错误' }
    ],
    answer: ['A'],
    explanation:
      '数组部分初始化时，没写到的元素自动补 0，所以 a[2]=a[3]=a[4]=0。换成完全不初始化的 int a[5]; 才是随机值（垃圾值）。'
  },
  {
    id: '1021',
    title: '二维数组与对角线',
    kp: 'kp06',
    difficulty: 2,
    type: 'blank',
    stem: '下面程序输出什么？',
    code: 'int a[2][3] = {{1, 2, 3}, {4, 5, 6}};\nint s = 0;\nfor (int i = 0; i < 2; i++)\n    for (int j = 0; j < 3; j++)\n        if (j == i) s += a[i][j];\nprintf("%d", s);',
    answer: ['6'],
    explanation:
      '条件 j==i 只取主对角线上的元素：a[0][0]=1、a[1][1]=5，和为 6。注意这个数组只有 2 行，a[2][2] 并不存在。'
  },
  {
    id: '1022',
    title: '求数组长度',
    kp: 'kp06',
    difficulty: 1,
    type: 'blank',
    stem: '下面程序输出什么？',
    code: 'int a[] = {5, 3, 9, 1};\nprintf("%d", (int)(sizeof(a) / sizeof(a[0])));',
    answer: ['4'],
    explanation:
      'sizeof(a) 是整个数组的字节数，sizeof(a[0]) 是单个元素的字节数，相除就是元素个数。这个技巧只在数组还在当前作用域内有效——一旦把它传进函数，数组名会退化成指针，sizeof 就变成指针的大小了。'
  },

  {
    id: '1023',
    title: '字符串必须用 \\0 结尾',
    kp: 'kp07',
    difficulty: 2,
    type: 'single',
    stem: '下面程序的输出是？',
    code: "char s[5] = {'a', 'b', 'c'};\nprintf(\"%s\", s);",
    options: [
      { key: 'A', text: 'abc' },
      { key: 'B', text: 'abc 后面跟着乱码' },
      { key: 'C', text: '编译错误' },
      { key: 'D', text: '什么都不输出' }
    ],
    answer: ['A'],
    explanation:
      '用花括号部分初始化数组时，剩余元素补 0，所以 s[3] 是 \'\\0\'，字符串正常结束，输出 abc。但如果写成 char s[3] = {\'a\',\'b\',\'c\'};（没给 \'\\0\' 留位置）再用 %s 打印，就是未定义行为。'
  },
  {
    id: '1024',
    title: 'sizeof 与 strlen',
    kp: 'kp07',
    difficulty: 1,
    type: 'blank',
    stem: '下面程序输出的两个数字是什么？（中间一个空格）',
    code: 'char s[] = "hello";\nprintf("%d %d", (int)sizeof(s), (int)strlen(s));',
    answer: ['6 5'],
    explanation:
      '"hello" 有 5 个可见字符，加上结尾 \'\\0\'，数组实际占 6 字节。sizeof 算数组总字节数 = 6，strlen 数到 \'\\0\' 为止 = 5。'
  },
  {
    id: '1025',
    title: 'strcat 与 strcpy',
    kp: 'kp07',
    difficulty: 1,
    type: 'blank',
    stem: '下面程序输出什么？',
    code: 'char s[20] = "C";\nstrcat(s, "OJ");\nstrcpy(s, "Hi");\nprintf("%s", s);',
    answer: ['Hi'],
    explanation:
      'strcat 把 "OJ" 接到 s 末尾，得到 "COJ"；strcpy 用 "Hi" 整个覆盖 s（连 \'\\0\' 一起复制），所以最终是 "Hi"。strcpy 不做长度检查，目标数组要足够大。'
  },
  {
    id: '1026',
    title: '修改字符串中的字符',
    kp: 'kp07',
    difficulty: 2,
    type: 'blank',
    stem: '下面程序输出什么？',
    code: 'char s[] = "hello";\ns[0] = s[4];\nprintf("%s", s);',
    answer: ['oello'],
    explanation:
      "s[4] 是 'o'，赋给 s[0] 后首字母变成 'o'，其余字符不变，得到 oello。注意这里必须用 char s[] 而不是 char *s，后者指向字符串常量，修改它是未定义行为。"
  },

  {
    id: '1027',
    title: '函数参数是值传递',
    kp: 'kp08',
    difficulty: 1,
    type: 'single',
    stem: '下面程序的输出是？',
    code: 'void f(int x) { x = 100; }\n\nint main(void) {\n    int a = 1;\n    f(a);\n    printf("%d", a);\n    return 0;\n}',
    options: [
      { key: 'A', text: '1' },
      { key: 'B', text: '100' },
      { key: 'C', text: '101' },
      { key: 'D', text: '编译错误' }
    ],
    answer: ['A'],
    explanation:
      'C 语言参数是值传递，f 收到的只是 a 的一份拷贝，改 x 不影响 main 里的 a。要修改外面的变量必须传指针（或返回新值）。'
  },
  {
    id: '1028',
    title: '递归求阶乘',
    kp: 'kp08',
    difficulty: 1,
    type: 'single',
    stem: 'int f(int n) { return n <= 1 ? 1 : n * f(n - 1); }  则 f(5) 的值是？',
    options: [
      { key: 'A', text: '5' },
      { key: 'B', text: '20' },
      { key: 'C', text: '120' },
      { key: 'D', text: '死循环' }
    ],
    answer: ['C'],
    explanation:
      'f(5) = 5×f(4) = 5×4×f(3) = 5×4×3×f(2) = 5×4×3×2×f(1) = 5×4×3×2×1 = 120。n<=1 是递归的终止条件，缺了它会无限递归直到栈溢出。'
  },
  {
    id: '1029',
    title: '递归数列',
    kp: 'kp08',
    difficulty: 3,
    type: 'blank',
    stem: '下面程序输出什么？',
    code: 'int f(int n) { return n <= 2 ? n : f(n - 1) + f(n - 2); }\nprintf("%d", f(5));',
    answer: ['8'],
    explanation:
      'f(1)=1、f(2)=2；f(3)=f(2)+f(1)=3；f(4)=f(3)+f(2)=5；f(5)=f(4)+f(3)=8。手工展开递归时，一定要从最小的 n 开始往上推。'
  },
  {
    id: '1030',
    title: 'static 局部变量只初始化一次',
    kp: 'kp08',
    difficulty: 2,
    type: 'blank',
    stem: '下面程序输出什么？',
    code: 'void g(void) {\n    static int c = 0;\n    ++c;\n    printf("%d", c);\n}\n\nint main(void) {\n    g(); g(); g();\n    return 0;\n}',
    answer: ['123'],
    explanation:
      'static 局部变量只初始化一次，函数返回后不会被销毁，下次调用接着用。三次调用分别打印 1、2、3，连起来是 123。如果是普通的 int c = 0; 每次调用都重新置 0，输出会是 111。'
  },

  {
    id: '1031',
    title: '指针与数组的关系',
    kp: 'kp09',
    difficulty: 1,
    type: 'single',
    stem: '下面程序的输出是？',
    code: 'int a[3] = {10, 20, 30};\nint *p = a;\nprintf("%d", *(p + 2));',
    options: [
      { key: 'A', text: '10' },
      { key: 'B', text: '20' },
      { key: 'C', text: '30' },
      { key: 'D', text: '一个地址值' }
    ],
    answer: ['C'],
    explanation:
      '数组名 a 在表达式中退化为指向首元素的指针，p 指向 a[0]。p+2 指向 a[2]，*(p+2) 就是 30，等价于 a[2]。'
  },
  {
    id: '1032',
    title: '指针加 1 加多少',
    kp: 'kp09',
    difficulty: 2,
    type: 'single',
    stem: 'int a[5] = {0,1,2,3,4};  int *p = &a[1];  那么 p + 1 指向哪个元素？',
    options: [
      { key: 'A', text: 'a[0]' },
      { key: 'B', text: 'a[1]' },
      { key: 'C', text: 'a[2]' },
      { key: 'D', text: 'a[1] 后面的下一个字节' }
    ],
    answer: ['C'],
    explanation:
      '指针加 1 不是地址加 1 字节，而是跳过“一个元素”的大小。int 占 4 字节，所以 p+1 的地址值实际加了 4。p 指向 a[1]，p+1 就指向 a[2]。'
  },
  {
    id: '1033',
    title: '通过指针修改目标变量',
    kp: 'kp09',
    difficulty: 1,
    type: 'blank',
    stem: '下面程序输出什么？',
    code: 'int a = 5;\nint *p = &a;\n*p = *p + 3;\nprintf("%d", a);',
    answer: ['8'],
    explanation:
      'p 保存 a 的地址，*p 就代表 a 本身。*p = *p + 3 等价于 a = a + 3，所以 a 变成 8。& 取地址、* 解引用，是最核心的一对运算符。'
  },
  {
    id: '1034',
    title: '指针偏移取值',
    kp: 'kp09',
    difficulty: 2,
    type: 'blank',
    stem: '下面程序输出什么？',
    code: 'int a[4] = {1, 2, 3, 4};\nint *p = &a[1];\nprintf("%d", *(p + 1));',
    answer: ['3'],
    explanation:
      'p 指向 a[1]（值为 2），p+1 指向 a[2]，解引用得到 3。'
  },

  {
    id: '1035',
    title: '结构体指针用 -> 访问',
    kp: 'kp10',
    difficulty: 1,
    type: 'single',
    stem: '下面程序的输出是？',
    code: 'struct Point { int x; int y; };\nstruct Point p = {1, 2};\nstruct Point *q = &p;\nprintf("%d", q->y);',
    options: [
      { key: 'A', text: '1' },
      { key: 'B', text: '2' },
      { key: 'C', text: '编译错误' },
      { key: 'D', text: '一个地址值' }
    ],
    answer: ['B'],
    explanation:
      'q 是指向结构体的指针，q->y 完全等价于 (*q).y，取到 p 的 y 成员，值为 2。结构体变量用 . 访问，结构体指针用 -> 访问。'
  },
  {
    id: '1036',
    title: '结构体大小不等于成员之和',
    kp: 'kp10',
    difficulty: 3,
    type: 'single',
    stem: '在主流编译器（默认对齐设置）下，sizeof(struct S) 的值是？',
    code: 'struct S {\n    char c;\n    int  i;\n};',
    options: [
      { key: 'A', text: '5' },
      { key: 'B', text: '6' },
      { key: 'C', text: '8' },
      { key: 'D', text: '4' }
    ],
    answer: ['C'],
    explanation:
      '为了让 int 成员落在 4 字节对齐的地址上，编译器会在 char c 后面插入 3 个填充字节：1(char) + 3(填充) + 4(int) = 8。这就是内存对齐，也是结构体大小常常不等于成员大小之和的原因。'
  },
  {
    id: '1037',
    title: '结构体数组的成员访问',
    kp: 'kp10',
    difficulty: 1,
    type: 'blank',
    stem: '下面程序输出什么？',
    code: 'struct Point { int x, y; };\nstruct Point a[2] = {{1, 2}, {3, 4}};\nprintf("%d", a[1].x);',
    answer: ['3'],
    explanation:
      'a[1] 是第二个结构体 {3, 4}，它的 x 成员是 3。先按数组下标取结构体，再用 . 取成员。'
  },

  {
    id: '1038',
    title: 'fopen 打开失败返回什么',
    kp: 'kp11',
    difficulty: 1,
    type: 'single',
    stem: '用 "r" 模式打开一个不存在的文件，fopen 的返回值是？',
    options: [
      { key: 'A', text: '程序直接崩溃' },
      { key: 'B', text: 'NULL' },
      { key: 'C', text: '0 号文件指针' },
      { key: 'D', text: 'EOF' }
    ],
    answer: ['B'],
    explanation:
      'fopen 打开失败返回 NULL。所以正确写法必须先判断 if (fp == NULL) { ... }。少了这一步，后面的 fscanf / fgets 就是对空指针操作，程序直接崩溃。'
  },
  {
    id: '1039',
    title: '逐字符读文件',
    kp: 'kp11',
    difficulty: 2,
    type: 'single',
    stem: '下面这段代码的作用是？',
    code: 'int c;\nFILE *fp = fopen("data.txt", "r");\nif (fp == NULL) return 1;\nwhile ((c = fgetc(fp)) != EOF)\n    putchar(c);\nfclose(fp);',
    options: [
      { key: 'A', text: '只读取文件的第一行' },
      { key: 'B', text: '逐字符读取并输出整个文件内容' },
      { key: 'C', text: '统计文件有多少行' },
      { key: 'D', text: '有语法错误，while 的条件写错了' }
    ],
    answer: ['B'],
    explanation:
      'fgetc 每次读一个字符，读到文件末尾返回 EOF。while ((c = fgetc(fp)) != EOF) 是逐字符处理文件的标准写法。注意 c 必须声明成 int 而不是 char，否则无法正确区分 EOF(-1) 和值为 0xFF 的字符。'
  },

  {
    id: '1040',
    title: '宏为什么必须加括号',
    kp: 'kp12',
    difficulty: 3,
    type: 'single',
    stem: '下面程序的输出是？',
    code: '#define SQR(x) x * x\nprintf("%d", SQR(1 + 2));',
    options: [
      { key: 'A', text: '9' },
      { key: 'B', text: '5' },
      { key: 'C', text: '6' },
      { key: 'D', text: '编译错误' }
    ],
    answer: ['B'],
    explanation:
      '宏是纯文本替换，SQR(1 + 2) 会展开成 1 + 2 * 1 + 2，按优先级先算 2*1，得到 1+2+2 = 5。正确写法是 #define SQR(x) ((x) * (x))，给每个参数和整个表达式都加括号。这是宏最经典的坑。'
  },
  {
    id: '1041',
    title: '尖括号和双引号的区别',
    kp: 'kp12',
    difficulty: 1,
    type: 'single',
    stem: '关于 #include <stdio.h> 和 #include "myheader.h" 的区别，说法正确的是？',
    options: [
      { key: 'A', text: '完全一样，没有任何区别' },
      { key: 'B', text: '尖括号只在系统/编译器标准目录里找；双引号先在当前源文件所在目录找，找不到再去系统目录找' },
      { key: 'C', text: '双引号只能包含 C 标准库的头文件' },
      { key: 'D', text: '尖括号可以包含任意路径的文件' }
    ],
    answer: ['B'],
    explanation:
      '这是约定的查找顺序差异。自己写的头文件用双引号，C 标准库用尖括号。'
  },

  {
    id: '1042',
    title: '哪些是合法的标识符',
    kp: 'kp02',
    difficulty: 2,
    type: 'multiple',
    stem: '下面哪些是合法的 C 标识符（变量名）？（多选）',
    options: [
      { key: 'A', text: '_count' },
      { key: 'B', text: '2sum' },
      { key: 'C', text: 'int' },
      { key: 'D', text: 'sum_of_2' },
      { key: 'E', text: 'my-var' }
    ],
    answer: ['A', 'D'],
    explanation:
      '标识符只能由字母、数字、下划线组成，且不能以数字开头（所以 2sum 非法），不能是关键字（int 是关键字），不能包含减号这类运算符（my-var 里的 - 会被当成减号）。'
  },
  {
    id: '1043',
    title: '关于 int a[10] 的说法',
    kp: 'kp06',
    difficulty: 2,
    type: 'multiple',
    stem: '已知 int a[10];  下面哪些说法正确？（多选）',
    options: [
      { key: 'A', text: '合法下标范围是 0 ~ 9' },
      { key: 'B', text: 'a[10] 表示第 10 个元素' },
      { key: 'C', text: '在主流编译器下 sizeof(a) 等于 40' },
      { key: 'D', text: '在表达式中，数组名 a 可以看作指向首元素的指针' }
    ],
    answer: ['A', 'C', 'D'],
    explanation:
      '下标从 0 开始，10 个元素是 0~9，a[10] 越界（B 错）。sizeof(a) = 10×4 = 40。数组名在大多数表达式中会退化为指向 a[0] 的指针——但 sizeof(a) 时不会退化，正因如此才能求出整个数组的字节数。'
  },
  {
    id: '1044',
    title: '关于指针的说法',
    kp: 'kp09',
    difficulty: 3,
    type: 'multiple',
    stem: '下面关于指针的说法，哪些是正确的？（多选）',
    options: [
      { key: 'A', text: 'int *p; 声明的 p 是一个存放 int 类型地址的变量' },
      { key: 'B', text: '&a 用来取变量 a 的地址' },
      { key: 'C', text: '指针变量本身也占内存空间' },
      { key: 'D', text: '空指针 NULL 可以安全地解引用（*NULL）' }
    ],
    answer: ['A', 'B', 'C'],
    explanation:
      'D 错得最典型：解引用 NULL 是未定义行为，程序会直接崩溃。A、B、C 都对——指针就是存地址的变量，用 & 取地址、用 * 访问目标，而指针自己也要占 4 字节（32 位）或 8 字节（64 位）。'
  }
];
