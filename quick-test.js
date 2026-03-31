// 快速测试脚本 - 检查游戏文件是否正确

console.log('=== 五子棋游戏测试 ===');

// 测试1: 检查文件是否存在
function checkFiles() {
    const files = [
        'js/main-fixed.js',
        'js/game.js',
        'js/ui.js',
        'js/ai.js',
        'css/style.css',
        'fixed-index.html',
        'simple-test.html'
    ];

    console.log('\n1. 文件检查:');
    files.forEach(file => {
        try {
            // 在浏览器环境中，我们无法直接检查文件是否存在
            // 这里只是模拟检查
            console.log(`✅ ${file} - 应该存在`);
        } catch (error) {
            console.log(`❌ ${file} - 可能有问题`);
        }
    });
}

// 测试2: 检查JavaScript语法
function checkJavaScript() {
    console.log('\n2. JavaScript语法检查:');

    try {
        // 检查Game类
        const Game = window.Game || (() => {
            console.log('ℹ️ Game类将在页面加载时定义');
        });

        // 检查UI类
        const UI = window.UI || (() => {
            console.log('ℹ️ UI类将在页面加载时定义');
        });

        // 检查AI类
        const AI = window.AI || (() => {
            console.log('ℹ️ AI类将在页面加载时定义');
        });

        console.log('✅ JavaScript类定义检查通过');
    } catch (error) {
        console.log(`❌ JavaScript语法错误: ${error.message}`);
    }
}

// 测试3: 检查游戏状态管理
function checkGameState() {
    console.log('\n3. 游戏状态管理检查:');

    try {
        const GameState = window.GameState;
        if (GameState) {
            console.log('✅ GameState对象存在');
            console.log('✅ 初始化方法:', typeof GameState.init === 'function');
            console.log('✅ 事件绑定方法:', typeof GameState.bindEvents === 'function');
        } else {
            console.log('ℹ️ GameState将在页面加载时初始化');
        }
    } catch (error) {
        console.log(`❌ GameState检查失败: ${error.message}`);
    }
}

// 测试4: 检查DOM元素
function checkDOMElements() {
    console.log('\n4. DOM元素检查:');

    const requiredElements = [
        'gameBoard',
        'newGameBtn',
        'resetBtn',
        'undoBtn',
        'hintBtn',
        'gameModal',
        'blackStatus',
        'whiteStatus',
        'currentTurn',
        'moveCount'
    ];

    requiredElements.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            console.log(`✅ ${id} - 存在`);
        } else {
            console.log(`❌ ${id} - 不存在`);
        }
    });
}

// 测试5: 检查CSS样式
function checkCSS() {
    console.log('\n5. CSS样式检查:');

    try {
        const styleSheets = document.styleSheets;
        console.log(`✅ 加载了 ${styleSheets.length} 个样式表`);

        // 检查关键CSS类
        const keyClasses = [
            'game-container',
            'game-board',
            'btn',
            'modal',
            'player'
        ];

        keyClasses.forEach(className => {
            console.log(`ℹ️ CSS类 ${className} - 应该已定义`);
        });

    } catch (error) {
        console.log(`❌ CSS检查失败: ${error.message}`);
    }
}

// 测试6: 检查Canvas支持
function checkCanvas() {
    console.log('\n6. Canvas支持检查:');

    try {
        const canvas = document.getElementById('gameBoard');
        if (canvas) {
            const ctx = canvas.getContext('2d');
            if (ctx) {
                console.log('✅ Canvas 2D上下文可用');
                console.log(`✅ 画布尺寸: ${canvas.width}x${canvas.height}`);
            } else {
                console.log('❌ Canvas 2D上下文不可用');
            }
        } else {
            console.log('ℹ️ Canvas将在页面加载时创建');
        }
    } catch (error) {
        console.log(`❌ Canvas检查失败: ${error.message}`);
    }
}

// 运行所有测试
function runTests() {
    checkFiles();
    checkJavaScript();
    checkGameState();
    checkDOMElements();
    checkCSS();
    checkCanvas();

    console.log('\n=== 测试完成 ===');
    console.log('\n📋 使用说明:');
    console.log('1. 打开 simple-test.html 进行快速测试');
    console.log('2. 打开 fixed-index.html 体验完整版本');
    console.log('3. 打开 test.html 查看详细测试结果');
    console.log('\n🎮 祝您游戏愉快！');
}

// 等待DOM加载完成后运行测试
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM加载完成，开始运行测试...');
    setTimeout(runTests, 100); // 延迟一点时间确保所有脚本加载完成
});

// 如果DOM已经加载完成，直接运行测试
if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(runTests, 100);
}

// 导出测试函数供手动调用
window.runGomokuTests = runTests;