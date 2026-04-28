using Xunit;

namespace Arboretum.Backend.Tests;

public class BasicTests
{
    [Fact]
    public void Test1_ThisIsAnExampleTest()
    {
        // Verifies the testing pipeline correctly discovers and runs xUnit tests

        // Arrange
        var expected = 4;
        
        // Act
        var actual = 2 + 2;

        // Assert
        Assert.Equal(expected, actual);
    }
}